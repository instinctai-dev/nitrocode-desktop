import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { selectRelevant, type Scored } from "./score"
import type { MemoryRecord } from "./record"

const MAX_BYTES = 8 * 1024 * 1024

export class MemoryStore {
  constructor(
    private readonly dir: string,
    private readonly maxRecords = 2000,
  ) {}

  get file(): string {
    return join(this.dir, "memory.jsonl")
  }

  append(record: MemoryRecord): void {
    mkdirSync(this.dir, { recursive: true })
    appendFileSync(this.file, JSON.stringify(record) + "\n", "utf8")
    this.trimIfNeeded()
  }

  readAll(): MemoryRecord[] {
    if (!existsSync(this.file)) return []
    const seen = new Map<string, MemoryRecord>()
    for (const line of readFileSync(this.file, "utf8").split("\n")) {
      const trimmed = line.trim()
      if (!trimmed) continue
      try {
        const r = JSON.parse(trimmed) as MemoryRecord
        if (r?.id) {
          seen.delete(r.id)
          seen.set(r.id, r)
        }
      } catch {
        // a half-written line must not take the whole memory down
      }
    }
    return [...seen.values()]
  }

  search(query: string, limit = 5): Scored[] {
    return selectRelevant(this.readAll(), query, { limit })
  }

  compact(keep = this.maxRecords): number {
    const all = this.readAll().slice(-keep)
    const tmp = this.file + ".tmp"
    writeFileSync(tmp, all.map((r) => JSON.stringify(r) + "\n").join(""), "utf8")
    renameSync(tmp, this.file)
    return all.length
  }

  stats(): { count: number; bytes: number; newest: string | null } {
    const all = this.readAll()
    return {
      count: all.length,
      bytes: existsSync(this.file) ? statSync(this.file).size : 0,
      newest: all.length ? all[all.length - 1].ts : null,
    }
  }

  private trimIfNeeded(): void {
    if (existsSync(this.file) && statSync(this.file).size > MAX_BYTES) this.compact(this.maxRecords)
  }
}
