import { describe, expect, test } from "bun:test"
import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { buildRecord, hasSecret, MemoryStore, redactSecrets, renderMemoryBlock, selectRelevant } from "../src/index"

const rec = (id: string, ts: string, title: string, summary: string, files: string[] = []) => ({
  id,
  ts,
  project: "nitrocode-desktop",
  title,
  summary,
  tags: [],
  files,
  queries: [],
})

describe("redaction", () => {
  test("strips every credential shape before it can be stored", () => {
    const text = [
      "key sk-or-v1-abcdefghijklmnopqrstuvwxyz012345",
      "gh token ghp_abcdefghijklmnopqrstuvwxyz0123456789",
      "aws AKIAIOSFODNN7EXAMPLE",
      "google AIzaSyA1234567890abcdefghijklmnopqrstuv",
      "db postgres://mo:hunter2@db.internal:5432/app",
      "password=hunter2",
      "Authorization: Bearer abcdef1234567890abcdef",
      "-----BEGIN RSA PRIVATE KEY-----\nMIIEow\n-----END RSA PRIVATE KEY-----",
    ].join("\n")
    const out = redactSecrets(text)
    for (const secret of [
      "sk-or-v1-abcdefghijklmnopqrstuvwxyz012345",
      "ghp_abcdefghijklmnopqrstuvwxyz0123456789",
      "AKIAIOSFODNN7EXAMPLE",
      "AIzaSyA1234567890abcdefghijklmnopqrstuv",
      "hunter2",
      "abcdef1234567890abcdef",
      "MIIEow",
    ]) {
      expect(out).not.toContain(secret)
    }
    expect(out).toContain("[redacted")
    expect(hasSecret(text)).toBe(true)
    expect(hasSecret("just a normal sentence")).toBe(false)
  })

  test("a pasted key in a user message never reaches the record", () => {
    const r = buildRecord({
      sessionID: "s1",
      directory: "/home/mo/projects/nitrocode-desktop",
      updated: Date.parse("2026-12-23T21:00:00Z"),
      messages: [
        { role: "user", text: "why does auth fail? my key is sk-proj-abcdefghijklmnop123456" },
        { role: "assistant", text: "because the header is wrong in packages/core/src/auth.ts" },
      ],
    })
    expect(JSON.stringify(r)).not.toContain("sk-proj-abcdefghijklmnop123456")
    expect(r.files).toContain("packages/core/src/auth.ts")
    expect(r.project).toBe("nitrocode-desktop")
  })
})

describe("records", () => {
  test("keeps the ask, the follow-up and the files touched", () => {
    const r = buildRecord({
      sessionID: "s2",
      title: "Arabic strings",
      directory: "/work/app",
      updated: Date.parse("2026-12-20T10:00:00Z"),
      messages: [
        { role: "user", text: "translate the settings screen to arabic" },
        { role: "assistant", text: "done in packages/app/src/settings.tsx" },
        { role: "user", text: "now fix the RTL order" },
      ],
    })
    expect(r.summary).toContain("translate the settings screen to arabic")
    expect(r.summary).toContain("RTL order")
    expect(r.queries).toHaveLength(2)
    expect(r.ts).toBe("2026-12-20T10:00:00.000Z")
  })
})

describe("recall", () => {
  const records = [
    rec("a", "2026-12-18T10:00:00.000Z", "Arabic translation", "translate the settings screen to arabic", [
      "packages/app/src/settings.tsx",
    ]),
    rec("b", "2026-12-19T10:00:00.000Z", "Build failure", "the windows installer fails on glibc", []),
    rec("c", "2026-12-20T10:00:00.000Z", "Memory design", "how should permanent memory store past sessions", [
      "packages/nitro-memory/src/store.ts",
    ]),
  ]

  test("the right past session comes first", () => {
    expect(selectRelevant(records, "arabic settings translation")[0].record.id).toBe("a")
    expect(selectRelevant(records, "installer glibc windows")[0].record.id).toBe("b")
    expect(selectRelevant(records, "permanent memory sessions")[0].record.id).toBe("c")
  })

  test("an unrelated question recalls nothing", () => {
    expect(selectRelevant(records, "what is the capital of peru")).toHaveLength(0)
  })

  test("arabic queries work too", () => {
    const ar = [rec("ar", "2026-12-21T10:00:00.000Z", "الترجمة العربية", "ترجمة شاشة الإعدادات إلى العربية", [])]
    expect(selectRelevant(ar, "ترجمة الإعدادات")[0].record.id).toBe("ar")
  })
})

describe("store", () => {
  test("round-trips, dedupes by session and compacts", () => {
    const dir = mkdtempSync(join(tmpdir(), "nitro-memory-"))
    const store = new MemoryStore(dir)
    store.append(rec("a", "2026-12-18T10:00:00.000Z", "one", "first"))
    store.append(rec("b", "2026-12-19T10:00:00.000Z", "two", "second"))
    store.append(rec("a", "2026-12-20T10:00:00.000Z", "one again", "first updated"))
    expect(store.readAll()).toHaveLength(2)
    expect(store.readAll().find((r) => r.id === "a")!.title).toBe("one again")
    expect(store.stats().count).toBe(2)
    expect(store.compact(1)).toBe(1)
    expect(store.readAll()).toHaveLength(1)
  })

  test("a corrupt line does not lose the rest", () => {
    const dir = mkdtempSync(join(tmpdir(), "nitro-memory-"))
    const store = new MemoryStore(dir)
    store.append(rec("a", "2026-12-18T10:00:00.000Z", "one", "first"))
    require("node:fs").appendFileSync(store.file, "{not json\n")
    store.append(rec("b", "2026-12-19T10:00:00.000Z", "two", "second"))
    expect(store.readAll().map((r) => r.id)).toEqual(["a", "b"])
  })
})

describe("prompt block", () => {
  test("renders a bounded block and stays inside its budget", () => {
    const records = [
      rec("a", "2026-12-18T10:00:00.000Z", "Arabic translation", "translate settings to arabic", ["a.tsx"]),
      rec("b", "2026-12-19T10:00:00.000Z", "Build failure", "windows installer fails", []),
    ]
    const block = renderMemoryBlock(records)
    expect(block).toContain("Arabic translation")
    expect(block).toContain("Build failure")
    expect(renderMemoryBlock(records, { budget: 120 }).length).toBeLessThanOrEqual(120)
    expect(renderMemoryBlock([])).toBe("")
  })
})
