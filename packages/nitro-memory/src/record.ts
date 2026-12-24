import { redactSecrets } from "./redact"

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
  ("a an and are as at be but by for from has have how i if in into is it its me my not of on or our so than that the their them then there these they this to was we were what when where which who why will with you your " +
    "في من على عن مع هذا هذه ذلك التي الذي كان كان هو هي ان أن او أو الى إلى ثم قد لا ما لم لن كل بعد قبل بين").split(/\s+/),
)

const FILE_RE =
  /(?:^|[\s("'`])((?:[\w.-]+\/)*[\w.-]+\.(?:ts|tsx|js|jsx|mjs|cjs|py|rs|go|java|kt|rb|php|cs|cpp|c|h|json|jsonl|md|mdx|css|scss|html|yml|yaml|toml|sql|sh|zsh|ps1|lua|swift|dart|vue|svelte))\b/g

export function tokenize(text: string): string[] {
  if (!text) return []
  return text
    .toLowerCase()
    .split(/[^\p{L}\p{N}_]+/u)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
}

function topTags(text: string, limit = 8): string[] {
  const counts = new Map<string, number>()
  for (const t of tokenize(text)) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([t]) => t)
}

export function buildRecord(input: {
  sessionID: string
  title?: string
  directory: string
  updated: number
  messages: Message[]
}): MemoryRecord {
  const users = input.messages
    .filter((m) => m.role === "user")
    .map((m) => redactSecrets(m.text).replace(/\s+/g, " ").trim())
    .filter(Boolean)

  const first = users[0] ?? ""
  const last = users.length > 1 ? users[users.length - 1] : ""
  const summary = [first.slice(0, 300), last.slice(0, 200)].filter(Boolean).join(" ... ")

  const files = new Set<string>()
  for (const m of input.messages) {
    for (const match of m.text.matchAll(FILE_RE)) {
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
    queries: users.slice(0, 3).map((q) => q.slice(0, 160)),
  }
}
