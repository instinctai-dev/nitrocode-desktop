import { describe, expect, test } from "bun:test"
import { appendFileSync, mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describeFindings, hasSecret, inspectSecrets, secretWarning } from "../src/memory/redact.js"
import {
  bound,
  buildRecord,
  inspectMessages,
  MAX_RECORD_BYTES,
  MemoryStore,
  recordingEnabled,
  redactSecrets,
  renderMemoryBlock,
  selectRelevant,
  type MemoryRecord,
} from "../src/memory/recall.js"

// Assembled at runtime so no credential-shaped literal lands in the repository.
const fake = (prefix: string, body: string) => prefix + body

const record = (id: string, ts: string, title: string, summary: string, files: string[] = []): MemoryRecord => ({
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
    const secrets = [
      fake("sk-or-v1-", "abcdefghijklmnopqrstuvwxyz012345"),
      fake("ghp_", "abcdefghijklmnopqrstuvwxyz0123456789"),
      fake("AKIA", "IOSFODNN7EXAMPLE"),
      fake("AIzaSy", "A1234567890abcdefghijklmnopqrstuv"),
      fake("Bearer ", "abcdef1234567890abcdef"),
      "hunter2",
      "MIIEow",
    ]
    const text = [
      "key " + secrets[0],
      "gh token " + secrets[1],
      "aws " + secrets[2],
      "google " + secrets[3],
      "db postgres://mo:hunter2@db.internal:5432/app",
      "password=hunter2",
      "Authorization: " + secrets[4],
      "-----BEGIN RSA PRIVATE KEY-----\nMIIEow\n-----END RSA PRIVATE KEY-----",
    ].join("\n")

    const out = redactSecrets(text)
    for (const secret of secrets) expect(out).not.toContain(secret)
    expect(out).toContain("[redacted")
    expect(hasSecret(text)).toBe(true)
    expect(hasSecret("a normal sentence about the build")).toBe(false)
  })

  test("a key pasted into chat never reaches the record", () => {
    const key = fake("sk-proj-", "abcdefghijklmnop123456")
    const built = buildRecord({
      sessionID: "s1",
      directory: "/home/mo/projects/nitrocode-desktop",
      updated: Date.parse("2026-12-23T21:00:00Z"),
      messages: [
        { role: "user", text: "why does auth fail? my key is " + key },
        { role: "assistant", text: "the header is wrong in packages/core/src/auth.ts" },
      ],
    })
    expect(JSON.stringify(built)).not.toContain(key)
    expect(built.files).toContain("packages/core/src/auth.ts")
    expect(built.project).toBe("nitrocode-desktop")
  })
})

describe("records", () => {
  test("keeps the ask, the follow-up and the files touched", () => {
    const built = buildRecord({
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
    expect(built.summary).toContain("translate the settings screen to arabic")
    expect(built.summary).toContain("RTL order")
    expect(built.queries).toHaveLength(2)
    expect(built.ts).toBe("2026-12-20T10:00:00.000Z")
  })

  test("a session with no prompts still produces a usable record", () => {
    const built = buildRecord({
      sessionID: "s3",
      directory: "/work/empty",
      updated: Date.parse("2026-12-21T10:00:00Z"),
      messages: [],
    })
    expect(built.title).toBe("empty")
    expect(built.summary).toBe("")
    expect(selectRelevant([built], "anything at all")).toHaveLength(0)
  })
})

describe("recall", () => {
  const records = [
    record("a", "2026-12-18T10:00:00.000Z", "Arabic translation", "translate the settings screen to arabic", [
      "packages/app/src/settings.tsx",
    ]),
    record("b", "2026-12-19T10:00:00.000Z", "Build failure", "the windows installer fails on glibc", []),
    record("c", "2026-12-20T10:00:00.000Z", "Memory design", "how should permanent memory store past sessions", [
      "packages/core/src/memory/recall.ts",
    ]),
  ]

  test("the right past session comes first", () => {
    expect(selectRelevant(records, "arabic settings translation")[0].record.id).toBe("a")
    expect(selectRelevant(records, "installer glibc windows")[0].record.id).toBe("b")
    expect(selectRelevant(records, "permanent memory sessions")[0].record.id).toBe("c")
  })

  test("an unrelated question recalls nothing", () => {
    expect(selectRelevant(records, "what is the capital of peru")).toHaveLength(0)
    expect(selectRelevant(records, "the")).toHaveLength(0)
  })

  test("arabic queries work too", () => {
    const arabic = [record("ar", "2026-12-21T10:00:00.000Z", "الترجمة العربية", "ترجمة شاشة الإعدادات إلى العربية", [])]
    expect(selectRelevant(arabic, "ترجمة الإعدادات")[0].record.id).toBe("ar")
  })

  test("a broad query recalls more than one session, and limit caps it", () => {
    const query = "arabic settings translation memory sessions"
    expect(selectRelevant(records, query).length).toBe(2)
    expect(selectRelevant(records, query, { limit: 1 })).toHaveLength(1)
  })
})

describe("store", () => {
  test("round-trips, dedupes by session, forgets and compacts", () => {
    const directory = mkdtempSync(join(tmpdir(), "nitro-memory-"))
    const store = new MemoryStore(directory)
    store.append(record("a", "2026-12-18T10:00:00.000Z", "one", "first"))
    store.append(record("b", "2026-12-19T10:00:00.000Z", "two", "second"))
    store.append(record("a", "2026-12-20T10:00:00.000Z", "one again", "first updated"))

    expect(store.readAll()).toHaveLength(2)
    expect(store.readAll().find((entry) => entry.id === "a")!.title).toBe("one again")
    expect(store.stats().count).toBe(2)
    expect(store.forget("a")).toBe(true)
    expect(store.forget("a")).toBe(false)
    expect(store.readAll().map((entry) => entry.id)).toEqual(["b"])
    expect(store.compact(1)).toBe(1)
    expect(store.readAll()).toHaveLength(1)
  })

  test("a corrupt line does not lose the rest", () => {
    const directory = mkdtempSync(join(tmpdir(), "nitro-memory-"))
    const store = new MemoryStore(directory)
    store.append(record("a", "2026-12-18T10:00:00.000Z", "one", "first"))
    appendFileSync(store.file, "{not json\n")
    store.append(record("b", "2026-12-19T10:00:00.000Z", "two", "second"))
    expect(store.readAll().map((entry) => entry.id)).toEqual(["a", "b"])
  })

  test("search goes through the store", () => {
    const directory = mkdtempSync(join(tmpdir(), "nitro-memory-"))
    const store = new MemoryStore(directory)
    store.append(record("a", "2026-12-18T10:00:00.000Z", "Arabic translation", "translate settings to arabic"))
    store.append(record("b", "2026-12-19T10:00:00.000Z", "Build failure", "windows installer fails"))
    expect(store.search("windows installer")[0].record.id).toBe("b")
  })
})

describe("prompt block", () => {
  test("renders a bounded block and stays inside its budget", () => {
    const records = [
      record("a", "2026-12-18T10:00:00.000Z", "Arabic translation", "translate settings to arabic", ["a.tsx"]),
      record("b", "2026-12-19T10:00:00.000Z", "Build failure", "windows installer fails", []),
    ]
    const block = renderMemoryBlock(records)
    expect(block).toContain("Arabic translation")
    expect(block).toContain("Build failure")
    expect(renderMemoryBlock(records, { budget: 120 }).length).toBeLessThanOrEqual(120)
    expect(renderMemoryBlock([])).toBe("")
  })
})

describe("secret report", () => {
  test("names the kinds it found and never repeats the value", () => {
    const key = fake("sk-proj-", "abcdefghijklmnop123456")
    const findings = inspectSecrets("my key is " + key + " and password=hunter2")
    const kinds = findings.map((finding) => finding.kind)
    expect(kinds).toContain("api-key")
    expect(kinds).toContain("assigned-secret")
    expect(JSON.stringify(findings)).not.toContain(key)
    expect(JSON.stringify(findings)).not.toContain("hunter2")
    expect(describeFindings(findings)).toContain("kept out of memory")
  })

  test("a clean message reports nothing", () => {
    expect(inspectSecrets("make the build faster")).toEqual([])
    expect(describeFindings([])).toBe("")
  })

  test("messages are inspected together, counted per kind", () => {
    const key = fake("ghp_", "abcdefghijklmnopqrstuvwxyz0123456789")
    const findings = inspectMessages([
      { role: "user", text: "token " + key },
      { role: "assistant", text: "use the same " + key },
      { role: "user", text: "thanks" },
    ])
    expect(findings).toEqual([{ kind: "github-token", count: 2 }])
  })
})

describe("opt out", () => {
  test("recording is on unless it was turned off", () => {
    expect(recordingEnabled({})).toBe(true)
    expect(recordingEnabled({ NITRO_MEMORY: "on" })).toBe(true)
    expect(recordingEnabled({ NITRO_MEMORY: "off" })).toBe(false)
    expect(recordingEnabled({ NITRO_MEMORY: "OFF" })).toBe(false)
    expect(recordingEnabled({ NITRO_MEMORY: "0" })).toBe(false)
  })
})

describe("store hardening", () => {
  const mode = (path: string) => require("node:fs").statSync(path).mode & 0o777

  test("the store is private: 0600 file in a 0700 folder", () => {
    const root = mkdtempSync(join(tmpdir(), "nitro-memory-"))
    const directory = join(root, "memory")
    const store = new MemoryStore(directory)
    expect(store.append(record("a", "2026-12-18T10:00:00.000Z", "one", "first")).stored).toBe(true)
    expect(mode(store.file)).toBe(0o600)
    expect(mode(directory)).toBe(0o700)
  })

  test("a loose file is tightened on the next write", () => {
    const directory = mkdtempSync(join(tmpdir(), "nitro-memory-"))
    const store = new MemoryStore(directory)
    store.append(record("a", "2026-12-18T10:00:00.000Z", "one", "first"))
    require("node:fs").chmodSync(store.file, 0o644)
    store.append(record("b", "2026-12-19T10:00:00.000Z", "two", "second"))
    expect(mode(store.file)).toBe(0o600)
  })

  test("a record that still carries a credential is not stored at all", () => {
    const directory = mkdtempSync(join(tmpdir(), "nitro-memory-"))
    const store = new MemoryStore(directory)
    const key = fake("sk-proj-", "abcdefghijklmnop123456")
    const dirty = { ...record("dirty", "2026-12-20T10:00:00.000Z", "leak", "key " + key) }
    const result = store.append(dirty)
    expect(result.stored).toBe(false)
    expect(result.findings.length).toBeGreaterThan(0)
    expect(store.readAll()).toHaveLength(0)
  })

  test("an oversized record is trimmed, and still readable", () => {
    const huge = record("big", "2026-12-21T10:00:00.000Z", "big", "x".repeat(40_000))
    expect(Buffer.byteLength(JSON.stringify(bound(huge)))).toBeLessThanOrEqual(MAX_RECORD_BYTES)
    const directory = mkdtempSync(join(tmpdir(), "nitro-memory-"))
    const store = new MemoryStore(directory)
    expect(store.append(huge).stored).toBe(true)
    expect(store.readAll()).toHaveLength(1)
    expect(store.stats().bytes).toBeLessThanOrEqual(MAX_RECORD_BYTES + 1)
  })

  test("forget keeps the file private", () => {
    const directory = mkdtempSync(join(tmpdir(), "nitro-memory-"))
    const store = new MemoryStore(directory)
    store.append(record("a", "2026-12-18T10:00:00.000Z", "one", "first"))
    store.append(record("b", "2026-12-19T10:00:00.000Z", "two", "second"))
    expect(store.forget("a")).toBe(true)
    expect(mode(store.file)).toBe(0o600)
  })
})

describe("secret warning", () => {
  test("names the kinds and never repeats the value", () => {
    const key = fake("ghp_", "abcdefghijklmnopqrstuvwxyz0123456789")
    const warning = secretWarning("here is my token " + key)
    expect(warning).toContain("credential")
    expect(warning).toContain("github-token")
    expect(warning).not.toContain(key)
    expect(warning).toContain("exactly as you typed it")
  })

  test("counts more than one, and stays quiet on a clean message", () => {
    const key = fake("sk-proj-", "abcdefghijklmnop123456")
    const warning = secretWarning("key " + key + " and password=hunter2")
    expect(warning).toContain("2 credentials")
    expect(warning).not.toContain("hunter2")
    expect(secretWarning("make the build faster")).toBeUndefined()
  })
})
