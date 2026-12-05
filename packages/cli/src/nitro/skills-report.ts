import path from "node:path"
import { syncSkillsDir, type SyncState } from "./sync"

export type LoadedSkill = { readonly name: string; readonly path: string; readonly description?: string }
export type Where = { readonly config: string; readonly cache: string; readonly home: string }

const inside = (root: string, file: string) => {
  const relative = path.relative(root, file)
  return relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative)
}

// Where a loaded skill came from, judged by its path.
export function sourceOf(file: string, where: Where) {
  if (file.startsWith("skill://")) return "built-in"
  if (inside(syncSkillsDir(where.cache), file)) return "synced"
  if (inside(path.join(where.config, "skills"), file) || inside(path.join(where.config, "skill"), file)) return "config"
  if (inside(path.join(where.home, ".claude"), file) || inside(path.join(where.home, ".agents"), file)) return "compat"
  return "project"
}

export function formatSkills(skills: readonly LoadedSkill[], where: Where, state: SyncState | undefined) {
  const rows = skills.toSorted((a, b) => a.name.localeCompare(b.name))
  const width = Math.max(4, ...rows.map((skill) => skill.name.length))
  const lines = [`${"NAME".padEnd(width)}  ${"FROM".padEnd(8)}  FOLDER`]
  for (const skill of rows)
    lines.push(`${skill.name.padEnd(width)}  ${sourceOf(skill.path, where).padEnd(8)}  ${path.dirname(skill.path)}`)
  lines.push("", `${rows.length} skills loaded`)
  lines.push(...formatSync(state, where))
  return lines.join("\n")
}

export function formatSync(state: SyncState | undefined, where: Where) {
  if (process.env.NITRO_NO_SYNC) return ["Sync: off (NITRO_NO_SYNC is set)"]
  if (!state) return [`Sync: never ran. Run "skills sync" to fetch. Cache: ${syncSkillsDir(where.cache)}`]
  const lines = [
    `Sync: ${state.repo}@${state.branch} ${state.sha.slice(0, 8)}, ${state.skills.length} skills, last ${state.syncedAt}`,
    `Cache: ${syncSkillsDir(where.cache)}`,
  ]
  if (state.skipped.length > 0) lines.push(`Kept yours over the repo copy: ${state.skipped.join(", ")}`)
  return lines
}
