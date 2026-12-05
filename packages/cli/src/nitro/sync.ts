import fs from "node:fs"
import path from "node:path"
import { seedFiles } from "./seed-data"

export const SOURCE = { repo: "instinctai-dev/opencode-pro-skills", branch: "main" } as const

const maxFiles = 400
const maxBytes = 1_000_000
const staleMs = 24 * 60 * 60 * 1000

export type SyncState = {
  readonly repo: string
  readonly branch: string
  readonly sha: string
  readonly syncedAt: string
  readonly skills: readonly string[]
  readonly skipped: readonly string[]
}

export type SyncResult =
  | { readonly status: "synced" | "current"; readonly state: SyncState }
  | { readonly status: "failed"; readonly reason: string }

type Fetch = (url: string, init?: RequestInit) => Promise<Response>

// Nitro keeps the synced skills in its own cache folder, never in ~/.config/opencode/skills.
export const syncRoot = (cache: string) => path.join(cache, "nitro", "skills-sync")
export const syncSkillsDir = (cache: string) => path.join(syncRoot(cache), "skills")
const stateFile = (cache: string) => path.join(syncRoot(cache), "state.json")

export function readSyncState(cache: string): SyncState | undefined {
  try {
    return JSON.parse(fs.readFileSync(stateFile(cache), "utf8")) as SyncState
  } catch {
    return undefined
  }
}

const safeSegment = (value: string) => /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(value)

// Two syncs can run at once in one process: the start-up refresh and an explicit `nitro skills sync`. Each needs its
// own staging and old folder, or one wipes the other's files mid-copy and leaves the cache short of what the state
// file claims.
let runs = 0
const unique = () => `${process.pid}-${++runs}-${Math.random().toString(36).slice(2, 8)}`

// A skill folder the user made or edited belongs to the user. The only folders the sync may shadow are untouched
// copies of what Nitro seeded itself. The core loader lets a skills.paths source win over the config folder, so a
// user-owned skill must stay out of the cache entirely.
export function userOwned(config: string, name: string) {
  const folder = path.join(config, "skills", name)
  if (!fs.existsSync(folder)) return false
  const seeded = seedFiles[`skills/${name}/SKILL.md`]
  if (seeded === undefined) return true
  try {
    return fs.readFileSync(path.join(folder, "SKILL.md"), "utf8") !== seeded
  } catch {
    return true
  }
}

type TreeEntry = { path: string; type: string; size?: number }

export async function syncSkills(input: {
  readonly config: string
  readonly cache: string
  readonly fetch?: Fetch
  readonly force?: boolean
}): Promise<SyncResult> {
  const get = input.fetch ?? fetch
  const { repo, branch } = SOURCE
  try {
    const headers = { accept: "application/vnd.github+json", "user-agent": "nitro-code" }
    const response = await get(`https://api.github.com/repos/${repo}/git/trees/${branch}?recursive=1`, { headers })
    if (!response.ok) return { status: "failed", reason: `GitHub answered ${response.status}` }
    const tree = (await response.json()) as { sha?: string; tree?: TreeEntry[]; truncated?: boolean }
    if (!tree.sha || !Array.isArray(tree.tree) || tree.truncated) return { status: "failed", reason: "unreadable tree" }

    const groups = new Map<string, string[]>()
    for (const entry of tree.tree) {
      if (entry.type !== "blob" || !entry.path.startsWith("skills/")) continue
      const parts = entry.path.split("/")
      if (parts.length < 3 || !parts.every(safeSegment) || (entry.size ?? 0) > maxBytes) continue
      groups.set(parts[1]!, [...(groups.get(parts[1]!) ?? []), entry.path])
    }
    const names = [...groups.keys()].filter((name) => groups.get(name)!.includes(`skills/${name}/SKILL.md`)).sort()
    const skipped = names.filter((name) => userOwned(input.config, name))
    const wanted = names.filter((name) => !skipped.includes(name))
    if (wanted.reduce((sum, name) => sum + groups.get(name)!.length, 0) > maxFiles)
      return { status: "failed", reason: "too many files" }

    const previous = readSyncState(input.cache)
    const unchanged =
      previous?.sha === tree.sha &&
      JSON.stringify(previous.skipped) === JSON.stringify(skipped) &&
      fs.existsSync(syncSkillsDir(input.cache))
    if (unchanged && !input.force) return { status: "current", state: previous }

    const root = syncRoot(input.cache)
    const staging = path.join(root, `.staging-${unique()}`)
    fs.rmSync(staging, { recursive: true, force: true })
    try {
      for (const name of wanted) {
        for (const file of groups.get(name)!) {
          const raw = await get(`https://raw.githubusercontent.com/${repo}/${branch}/${file}`, {
            headers: { "user-agent": "nitro-code" },
          })
          if (!raw.ok) return { status: "failed", reason: `${file}: ${raw.status}` }
          const target = path.join(staging, file)
          fs.mkdirSync(path.dirname(target), { recursive: true })
          fs.writeFileSync(target, new Uint8Array(await raw.arrayBuffer()))
        }
      }
      fs.mkdirSync(path.join(staging, "skills"), { recursive: true })
      const live = path.join(root, "skills")
      const old = path.join(root, `.old-${unique()}`)
      fs.rmSync(old, { recursive: true, force: true })
      if (fs.existsSync(live)) fs.renameSync(live, old)
      fs.renameSync(path.join(staging, "skills"), live)
      fs.rmSync(old, { recursive: true, force: true })
    } finally {
      fs.rmSync(staging, { recursive: true, force: true })
    }
    const state: SyncState = {
      repo,
      branch,
      sha: tree.sha,
      syncedAt: new Date().toISOString(),
      skills: wanted,
      skipped,
    }
    fs.writeFileSync(stateFile(input.cache), JSON.stringify(state, null, 2))
    return { status: "synced", state }
  } catch (error) {
    return { status: "failed", reason: error instanceof Error ? error.message : String(error) }
  }
}

// Point the config at the cache through the inline config layer, keeping whatever the user already set there.
// Returns false when the user's own inline config is not JSON, in which case it is left alone.
export function wireSyncedSkills(env: NodeJS.ProcessEnv, cache: string) {
  const dir = syncSkillsDir(cache)
  const existing = env.OPENCODE_CONFIG_CONTENT
  if (!existing) {
    env.OPENCODE_CONFIG_CONTENT = JSON.stringify({ skills: { paths: [dir] } })
    return true
  }
  try {
    const parsed = JSON.parse(existing) as { skills?: { paths?: string[] } }
    const paths = parsed.skills?.paths ?? []
    if (paths.includes(dir)) return true
    env.OPENCODE_CONFIG_CONTENT = JSON.stringify({ ...parsed, skills: { ...parsed.skills, paths: [...paths, dir] } })
    return true
  } catch {
    return false
  }
}

export function syncDue(cache: string, now = Date.now()) {
  const state = readSyncState(cache)
  if (!state) return true
  return now - Date.parse(state.syncedAt) > staleMs
}

// Start-up hook: wire the cache in, then refresh it in the background at most once a day. It never blocks the CLI
// and never throws. NITRO_NO_SYNC=1 turns the whole thing off.
export function startSkillSync(config: string, cache: string) {
  if (process.env.NITRO_NO_SYNC) return
  try {
    wireSyncedSkills(process.env, cache)
    if (!syncDue(cache)) return
    void syncSkills({ config, cache }).then((result) => {
      if (result.status === "failed" && process.env.NITRO_DEBUG) console.error("nitro skill sync failed", result.reason)
    })
  } catch (error) {
    if (process.env.NITRO_DEBUG) console.error("nitro skill sync failed", error)
  }
}
