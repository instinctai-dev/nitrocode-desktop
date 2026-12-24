/**
 * Permanent memory across sessions.
 *
 * Nitro keeps markdown memory files that the model reads at the start of every session
 * (`./instructions.ts`). Those hold what a person chose to write down. This module adds the other
 * half: an automatic record of what actually happened in earlier sessions, and recall of the ones
 * that look relevant to the prompt in front of us.
 *
 * Nothing here calls a model, needs an API key or sends history anywhere. Scoring is a small BM25
 * over the record text, which works for Arabic and English alike. Every string passes through
 * `redactSecrets` before it is stored, so a key pasted into chat never reaches disk.
 */
import { appendFileSync, chmodSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { inspectSecrets, redactSecrets, type SecretFinding } from "./redact.js"

export interface Message {
  role: string
  text: string
}

export interface MemoryRecord {
  id: string
  ts: string
  project: string
  title: string
  summary: string
  tags: string[]
  files: string[]
  queries: string[]
}

const STOPWORDS = new Set(
  (
    "a an and are as at be but by for from has have how i if in into is it its me my not of on or our so than that the their them then there these they this to was we were what when where which who why will with you your " +
    "في من على عن مع هذا هذه ذلك التي الذي كان هو هي ان أن او أو الى إلى ثم قد لا ما لم لن كل بعد قبل بين"
  ).split(/\s+/),
)

const FILE_RE =
  /(?:^|[\s("'`])((?:[\w.-]+\/)*[\w.-]+\.(?:ts|tsx|js|jsx|mjs|cjs|py|rs|go|java|kt|rb|php|cs|cpp|c|h|json|jsonl|md|mdx|css|scss|html|yml|yaml|toml|sql|sh|zsh|ps1|lua|swift|dart|vue|svelte))\b/g

export function tokenize(text: string): string[] {
  if (!text) return []
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}_]+/u)
    .filter((token) => token.length > 1 && !STOPWORDS.has(token))
}

function topTags(text: string, limit = 8): string[] {
  const counts = new Map<string, number>()
  for (const token of tokenize(text)) counts.set(token, (counts.get(token) ?? 0) + 1)
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([token]) => token)
}

/** One finished session, compressed to what recall can use later. Redacted on the way in. */
export function buildRecord(input: {
  sessionID: string
  title?: string
  directory: string
  updated: number
  messages: Message[]
}): MemoryRecord {
  const users = input.messages
    .filter((message) => message.role === "user")
    .map((message) => redactSecrets(message.text).replace(/\s+/g, " ").trim())
    // Session text arrives labelled ("[User]: ..."), which reads as noise in a title or summary.
    .map((text) => text.replace(/^\[(?:User|Assistant)\]:\s*/i, ""))
    .filter(Boolean)

  const first = users[0] ?? ""
  const last = users.length > 1 ? users[users.length - 1] : ""
  const summary = [first.slice(0, 300), last.slice(0, 200)].filter(Boolean).join(" ... ")

  const files = new Set<string>()
  for (const message of input.messages) {
    for (const match of message.text.matchAll(FILE_RE)) {
      files.add(match[1])
      if (files.size >= 12) break
    }
  }

  const project = input.directory.split(/[\\/]/).filter(Boolean).pop() ?? "unknown"
  const title = redactSecrets(input.title ?? "").slice(0, 120) || first.slice(0, 80) || project

  return {
    id: input.sessionID,
    ts: new Date(input.updated).toISOString(),
    project,
    title,
    summary,
    tags: topTags(`${title} ${summary}`),
    files: [...files],
    queries: users.slice(0, 3).map((query) => query.slice(0, 160)),
  }
}

export interface Scored {
  record: MemoryRecord
  score: number
}

const K1 = 1.2
const B = 0.75

function docTokens(record: MemoryRecord): string[] {
  return tokenize(
    `${record.title} ${record.summary} ${record.tags.join(" ")} ${record.files.join(" ")} ${record.project}`,
  )
}

/**
 * Ranks past records against a prompt. A query with two or more real terms needs at least two
 * matches before anything is recalled: one shared word is not a memory, and a wrong memory is
 * worse than none.
 */
export function selectRelevant(
  records: MemoryRecord[],
  query: string,
  options: { limit?: number; minScore?: number } = {},
): Scored[] {
  const limit = options.limit ?? 5
  const minScore = options.minScore ?? 0.25
  if (!records.length) return []

  const queryTokens = [...new Set(tokenize(query))]
  if (!queryTokens.length) return []
  const needMatches = Math.min(2, queryTokens.length)

  const docs = records.map(docTokens)
  const averageLength = docs.reduce((total, doc) => total + doc.length, 0) / docs.length || 1

  const documentFrequency = new Map<string, number>()
  for (const token of queryTokens) {
    documentFrequency.set(token, docs.filter((doc) => doc.includes(token)).length)
  }

  return records
    .map((record, index): Scored => {
      const doc = docs[index]
      const length = doc.length || 1
      let score = 0
      let matched = 0
      for (const token of queryTokens) {
        const frequency = doc.filter((entry) => entry === token).length
        if (!frequency) continue
        matched++
        const seen = documentFrequency.get(token) ?? 0
        const idf = Math.log(1 + (records.length - seen + 0.5) / (seen + 0.5))
        score += (idf * frequency * (K1 + 1)) / (frequency + K1 * (1 - B + (B * length) / averageLength))
      }
      return { record, score: matched >= needMatches ? score : 0 }
    })
    .filter((entry) => entry.score >= minScore)
    .sort((a, b) => b.score - a.score || (a.record.ts < b.record.ts ? 1 : -1))
    .slice(0, limit)
}

/** Trims one record to MAX_RECORD_BYTES, keeping the fields recall actually uses. */
export function bound(record: MemoryRecord): MemoryRecord {
  let bounded = record
  while (Buffer.byteLength(JSON.stringify(bounded)) > MAX_RECORD_BYTES) {
    const summary = bounded.summary
    const files = bounded.files
    const queries = bounded.queries
    if (summary.length > 0)
      bounded = { ...bounded, summary: summary.slice(0, Math.max(0, summary.length - 200)) }
    else if (files.length > 0) bounded = { ...bounded, files: files.slice(0, Math.max(0, files.length - 2)) }
    else if (queries.length > 0) bounded = { ...bounded, queries: queries.slice(0, Math.max(0, queries.length - 1)) }
    else bounded = { ...bounded, title: bounded.title.slice(0, 40), tags: [] }
  }
  return bounded
}

const MAX_BYTES = 8 * 1024 * 1024

/** Memory is private: the folder is 0700 and the file 0600, on creation and on every rewrite. */
const DIR_MODE = 0o700
const FILE_MODE = 0o600

/** One record may not exceed this, so a single enormous session cannot dominate the store. */
export const MAX_RECORD_BYTES = 8 * 1024

/** A record carrying a credential is not stored at all: redaction should have caught it already. */
export type AppendResult = { readonly stored: boolean; readonly findings: SecretFinding[] }

/** One JSONL file, one line per session, deduped by session id and compacted when it grows. */
export class MemoryStore {
  constructor(
    private readonly directory: string,
    private readonly maxRecords = 2000,
  ) {}

  get file(): string {
    return join(this.directory, "records.jsonl")
  }

  /**
   * Writes one record. Fails closed: if the serialised record still looks like it carries a
   * credential, nothing is written and the finding is returned so the caller can say so.
   */
  append(record: MemoryRecord): AppendResult {
    const bounded = bound(record)
    const line = JSON.stringify(bounded) + "\n"
    const findings = inspectSecrets(line)
    if (findings.length > 0) return { stored: false, findings }
    mkdirSync(this.directory, { recursive: true, mode: DIR_MODE })
    appendFileSync(this.file, line, { encoding: "utf8", mode: FILE_MODE })
    this.harden()
    this.trimIfNeeded()
    return { stored: true, findings: [] }
  }

  /** Makes an existing store private, for files written before this rule existed or by another tool. */
  harden(): void {
    if (!existsSync(this.file)) return
    const mode = statSync(this.file).mode & 0o777
    if (mode !== FILE_MODE) chmodSync(this.file, FILE_MODE)
  }

  readAll(): MemoryRecord[] {
    if (!existsSync(this.file)) return []
    const byId = new Map<string, MemoryRecord>()
    for (const line of readFileSync(this.file, "utf8").split("\n")) {
      const trimmed = line.trim()
      if (!trimmed) continue
      try {
        const record = JSON.parse(trimmed) as MemoryRecord
        if (!record?.id) continue
        byId.delete(record.id)
        byId.set(record.id, record)
      } catch {
        // a half-written line must never take the whole memory down
      }
    }
    return [...byId.values()]
  }

  search(query: string, limit = 5): Scored[] {
    return selectRelevant(this.readAll(), query, { limit })
  }

  forget(id: string): boolean {
    const all = this.readAll()
    const kept = all.filter((record) => record.id !== id)
    if (kept.length === all.length) return false
    this.write(kept)
    return true
  }

  compact(keep = this.maxRecords): number {
    const kept = this.readAll().slice(-keep)
    this.write(kept)
    return kept.length
  }

  stats(): { count: number; bytes: number; newest: string | null } {
    const all = this.readAll()
    return {
      count: all.length,
      bytes: existsSync(this.file) ? statSync(this.file).size : 0,
      newest: all.length ? all[all.length - 1].ts : null,
    }
  }

  private write(records: MemoryRecord[]): void {
    const temporary = this.file + ".tmp"
    mkdirSync(this.directory, { recursive: true, mode: DIR_MODE })
    writeFileSync(temporary, records.map((record) => JSON.stringify(bound(record)) + "\n").join(""), {
      encoding: "utf8",
      mode: FILE_MODE,
    })
    renameSync(temporary, this.file)
    this.harden()
  }

  private trimIfNeeded(): void {
    if (existsSync(this.file) && statSync(this.file).size > MAX_BYTES) this.compact(this.maxRecords)
  }
}

export const MEMORY_HEADER = "## Earlier sessions that look relevant"

/** The recalled sessions as one bounded block, or "" when there is nothing worth recalling. */
export function renderMemoryBlock(records: MemoryRecord[], options: { budget?: number } = {}): string {
  const budget = options.budget ?? 1200
  if (!records.length) return ""
  const lines: string[] = [MEMORY_HEADER]
  let used = MEMORY_HEADER.length
  for (const record of records) {
    const date = record.ts.slice(0, 10)
    const files = record.files.length ? ` [${record.files.slice(0, 4).join(", ")}]` : ""
    const line = `- ${date} · ${record.project} · ${record.title} — ${record.summary}${files}`
    const clipped = line.length > 320 ? line.slice(0, 317) + "..." : line
    if (used + clipped.length + 1 > budget) break
    lines.push(clipped)
    used += clipped.length + 1
  }
  return lines.length > 1 ? lines.join("\n") : ""
}

/** Off switch, so recording can be turned off without deleting anything already stored. */
export function recordingEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  const value = (env.NITRO_MEMORY ?? "").trim().toLowerCase()
  return !(value === "off" || value === "0" || value === "false" || value === "no")
}

/**
 * What a message would leak into memory, for a caller that wants to warn the person.
 * Counts and kinds only: the secret itself is never returned.
 */
export function inspectMessages(messages: Message[]): SecretFinding[] {
  const merged = new Map<string, number>()
  for (const message of messages) {
    for (const finding of inspectSecrets(message.text)) {
      merged.set(finding.kind, (merged.get(finding.kind) ?? 0) + finding.count)
    }
  }
  return [...merged.entries()].map(([kind, count]) => ({ kind, count }) as SecretFinding)
}

export { redactSecrets, hasSecret, inspectSecrets, describeFindings, type SecretFinding, type SecretKind } from "./redact.js"
