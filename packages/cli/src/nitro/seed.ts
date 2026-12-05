import fs from "node:fs"
import path from "node:path"
import { seedFiles } from "./seed-data"

export type SeedResult = { readonly skills: string[]; readonly files: string[] }

// Nitro Code: put the bundled skills, the starter memory file and the /memory command into the global config
// the first time the CLI runs, the same copy-once rule the desktop app uses. Nothing that exists is overwritten:
// a skill folder the user edited or removed-and-recreated is left alone, and so is an edited MEMORY.md.
export function seedNitro(config: string): SeedResult {
  const result: SeedResult = { skills: [], files: [] }
  const skillRoots = new Set(
    Object.keys(seedFiles)
      .filter((key) => key.startsWith("skills/"))
      .map((key) => key.split("/")[1]!),
  )
  const skipped = new Set([...skillRoots].filter((name) => fs.existsSync(path.join(config, "skills", name))))

  for (const [key, content] of Object.entries(seedFiles)) {
    const parts = key.split("/")
    if (parts[0] === "skills" && skipped.has(parts[1]!)) continue
    const target = path.join(config, ...parts)
    if (parts[0] !== "skills" && fs.existsSync(target)) continue
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, content)
    if (parts[0] === "skills") {
      if (!result.skills.includes(parts[1]!)) result.skills.push(parts[1]!)
      continue
    }
    result.files.push(key)
  }
  return result
}

// A failed seed must never stop the CLI from starting.
export function seedNitroQuietly(config: string) {
  if (process.env.NITRO_NO_SEED) return
  try {
    seedNitro(config)
  } catch (error) {
    if (process.env.NITRO_DEBUG) console.error("nitro seed failed", error)
  }
}
