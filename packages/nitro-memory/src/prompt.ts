import type { MemoryRecord } from "./record"

export const MEMORY_HEADER = "## Nitro memory — earlier sessions that look relevant"

export function renderMemoryBlock(records: MemoryRecord[], opts: { budget?: number } = {}): string {
  const budget = opts.budget ?? 1200
  if (!records.length) return ""
  const lines: string[] = [MEMORY_HEADER]
  let used = MEMORY_HEADER.length
  for (const r of records) {
    const date = r.ts.slice(0, 10)
    const files = r.files.length ? ` [${r.files.slice(0, 4).join(", ")}]` : ""
    const line = `- ${date} · ${r.project} · ${r.title} — ${r.summary}${files}`
    const clipped = line.length > 320 ? line.slice(0, 317) + "..." : line
    if (used + clipped.length + 1 > budget) break
    lines.push(clipped)
    used += clipped.length + 1
  }
  return lines.length > 1 ? lines.join("\n") : ""
}
