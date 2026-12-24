import { tokenize, type MemoryRecord } from "./record"

export interface Scored {
  record: MemoryRecord
  score: number
}

const K1 = 1.2
const B = 0.75

function docTokens(r: MemoryRecord): string[] {
  return tokenize(`${r.title} ${r.summary} ${r.tags.join(" ")} ${r.files.join(" ")} ${r.project}`)
}

export function selectRelevant(
  records: MemoryRecord[],
  query: string,
  opts: { limit?: number; minScore?: number } = {},
): Scored[] {
  const limit = opts.limit ?? 5
  const minScore = opts.minScore ?? 0.25
  if (!records.length) return []

  const qTokens = [...new Set(tokenize(query))]
  if (!qTokens.length) return []
  // one shared word is not a memory: a query with two or more terms needs at least two matches
  const needMatches = Math.min(2, qTokens.length)

  const docs = records.map(docTokens)
  const avgLen = docs.reduce((n, d) => n + d.length, 0) / docs.length || 1

  const df = new Map<string, number>()
  for (const q of qTokens) df.set(q, docs.filter((d) => d.includes(q)).length)

  const scored: Scored[] = records.map((record, i) => {
    const d = docs[i]
    const len = d.length || 1
    let score = 0
    let matched = 0
    for (const q of qTokens) {
      const tf = d.filter((t) => t === q).length
      if (!tf) continue
      matched++
      const n = df.get(q) ?? 0
      const idf = Math.log(1 + (records.length - n + 0.5) / (n + 0.5))
      score += (idf * tf * (K1 + 1)) / (tf + K1 * (1 - B + (B * len) / avgLen))
    }
    return { record, score: matched >= needMatches ? score : 0 }
  })

  return scored
    .filter((s) => s.score >= minScore)
    .sort((a, b) => b.score - a.score || (a.record.ts < b.record.ts ? 1 : -1))
    .slice(0, limit)
}
