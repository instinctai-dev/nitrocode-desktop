import { chmodSync, existsSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs"
import path from "node:path"

/** One recorded session, as packages/core/src/memory/recall.ts writes it. */
export type MemoryRecord = {
  readonly id: string
  readonly ts: string
  readonly project: string
  readonly title: string
  readonly summary: string
  readonly tags: readonly string[]
  readonly files: readonly string[]
  readonly queries: readonly string[]
}

export const memoryDir = (config: string) => path.join(config, "memory")
export const memoryFile = (config: string) => path.join(memoryDir(config), "records.jsonl")

/** Reads the store the same way the app does: last write per session id wins, a bad line is skipped. */
export function readRecords(config: string): MemoryRecord[] {
  const file = memoryFile(config)
  if (!existsSync(file)) return []
  const byId = new Map<string, MemoryRecord>()
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const trimmed = line.trim()
    if (!trimmed) continue
    try {
      const record = JSON.parse(trimmed) as MemoryRecord
      if (!record?.id) continue
      byId.delete(record.id)
      byId.set(record.id, record)
    } catch {
      // a half-written line must not hide the rest of someone's memory
    }
  }
  return [...byId.values()]
}

const oneLine = (text: string, width: number) => {
  const flat = text.replace(/\s+/g, " ").trim()
  return flat.length > width ? flat.slice(0, width - 1) + "…" : flat
}

export function formatList(records: readonly MemoryRecord[], limit = 20): string {
  if (records.length === 0)
    return [
      "Nitro Code has not remembered any sessions yet.",
      `It writes one record per finished session to ${"memory/records.jsonl"} in your config folder.`,
    ].join("\n")
  const rows = records.slice(-limit).reverse()
  const lines = [`${"DATE".padEnd(10)}  ${"PROJECT".padEnd(16)}  SESSION`]
  for (const record of rows)
    lines.push(
      `${record.ts.slice(0, 10).padEnd(10)}  ${oneLine(record.project, 16).padEnd(16)}  ${oneLine(record.title, 60)}`,
    )
  lines.push("", `${records.length} session${records.length === 1 ? "" : "s"} in memory, newest first (${rows.length} shown)`)
  return lines.join("\n")
}

export function search(records: readonly MemoryRecord[], query: string, limit = 10): MemoryRecord[] {
  const terms = [
    ...new Set(
      query
        .toLowerCase()
        .split(/[^\p{L}\p{N}_]+/u)
        .filter((term) => term.length > 1),
    ),
  ]
  if (terms.length === 0) return []
  const scored = records.map((record) => {
    const haystack = `${record.title} ${record.summary} ${record.tags.join(" ")} ${record.files.join(" ")} ${record.project}`.toLowerCase()
    let score = 0
    for (const term of terms) if (haystack.includes(term)) score++
    return { record, score }
  })
  return scored
    .filter((entry) => entry.score >= Math.min(2, terms.length))
    .sort((a, b) => b.score - a.score || (a.record.ts < b.record.ts ? 1 : -1))
    .slice(0, limit)
    .map((entry) => entry.record)
}

export function formatSearch(records: readonly MemoryRecord[], query: string): string {
  if (records.length === 0) return `Nothing in memory matches "${query}".`
  const lines = [`${records.length} match${records.length === 1 ? "" : "es"} for "${query}":`, ""]
  for (const record of records) {
    lines.push(`${record.ts.slice(0, 10)} · ${record.project} · ${record.title}`)
    if (record.summary) lines.push(`  ${oneLine(record.summary, 160)}`)
    lines.push(`  id ${record.id}`)
  }
  return lines.join("\n")
}

export function forget(config: string, id: string): boolean {
  const records = readRecords(config)
  const kept = records.filter((record) => record.id !== id)
  if (kept.length === records.length) return false
  const file = memoryFile(config)
  const temporary = file + ".tmp"
  // Memory is private: rewriting it must not loosen the file to the default umask.
  writeFileSync(temporary, kept.map((record) => JSON.stringify(record) + "\n").join(""), {
    encoding: "utf8",
    mode: 0o600,
  })
  renameSync(temporary, file)
  if ((statSync(file).mode & 0o777) !== 0o600) chmodSync(file, 0o600)
  return true
}

export function formatStats(config: string, records: readonly MemoryRecord[]): string {
  const file = memoryFile(config)
  const bytes = existsSync(file) ? readFileSync(file).byteLength : 0
  const projects = new Set(records.map((record) => record.project))
  return [
    `Sessions remembered: ${records.length}`,
    `Projects: ${projects.size}`,
    `Newest: ${records.length ? records[records.length - 1].ts.slice(0, 10) : "none"}`,
    `Oldest: ${records.length ? records[0].ts.slice(0, 10) : "none"}`,
    `Store: ${file} (${(bytes / 1024).toFixed(1)} KB)`,
    process.env.NITRO_MEMORY && /^(off|0|false|no)$/i.test(process.env.NITRO_MEMORY.trim())
      ? "Recording: off (NITRO_MEMORY is set)"
      : "Recording: on",
  ].join("\n")
}
