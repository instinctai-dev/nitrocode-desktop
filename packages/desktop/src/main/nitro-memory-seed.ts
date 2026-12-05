import fs from "node:fs"
import path from "node:path"

// Nitro Code: the starter memory file and the /memory command that ship with the app, and where each
// one lives inside the global config. The copy is one-way and once: a file the user already has is
// never replaced.
export const memoryFiles = [
  { from: "MEMORY.md", to: "memory/MEMORY.md" },
  { from: "command/memory.md", to: "command/memory.md" },
] as const

export function seedMemoryFiles(source: string, config: string) {
  for (const file of memoryFiles) {
    copyOnce(path.join(source, file.from), path.join(config, file.to))
  }
}

function copyOnce(from: string, to: string) {
  if (fs.existsSync(to)) return

  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.writeFileSync(to, fs.readFileSync(from))
}
