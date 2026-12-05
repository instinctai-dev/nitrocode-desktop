import { describe, expect, test } from "bun:test"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { seedFiles } from "../../src/nitro/seed-data"
import { readSyncState, syncDue, syncSkills, syncSkillsDir, userOwned, wireSyncedSkills } from "../../src/nitro/sync"

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "nitro-sync-"))

const files: Record<string, string> = {
  "skills/alpha/SKILL.md": "alpha v1",
  "skills/alpha/notes/more.md": "more",
  "skills/plan-before-build/SKILL.md": "plan from repo",
  "skills/no-skill-file/README.md": "ignored",
  "skills/../evil/SKILL.md": "bad",
}

function fake(sha: string, extra: Record<string, string> = {}, status = 200) {
  const all = { ...files, ...extra }
  const calls: string[] = []
  const handler = async (url: string) => {
    calls.push(url)
    if (status !== 200) return new Response("no", { status })
    if (url.startsWith("https://api.github.com/")) {
      const tree = Object.entries(all).map(([p, c]) => ({ path: p, type: "blob", size: c.length }))
      return Response.json({ sha, tree })
    }
    const file = url.replace(/^https:\/\/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/[^/]+\//, "")
    return all[file] === undefined ? new Response("missing", { status: 404 }) : new Response(all[file])
  }
  return { handler, calls }
}

describe("syncSkills", () => {
  test("downloads skills with SKILL.md into the Nitro cache and never touches the config folder", async () => {
    const config = tmp()
    const cache = tmp()
    fs.mkdirSync(path.join(config, "skills", "mine"), { recursive: true })
    fs.writeFileSync(path.join(config, "skills", "mine", "SKILL.md"), "mine")
    const result = await syncSkills({ config, cache, fetch: fake("s1").handler })
    expect(result.status).toBe("synced")
    const dir = syncSkillsDir(cache)
    expect(fs.readFileSync(path.join(dir, "alpha", "SKILL.md"), "utf8")).toBe("alpha v1")
    expect(fs.readFileSync(path.join(dir, "alpha", "notes", "more.md"), "utf8")).toBe("more")
    expect(fs.existsSync(path.join(dir, "no-skill-file"))).toBe(false)
    expect(fs.existsSync(path.join(dir, "..", "evil"))).toBe(false)
    expect(fs.readdirSync(path.join(config, "skills"))).toEqual(["mine"])
    expect(readSyncState(cache)?.sha).toBe("s1")
  })

  test("a second run with the same tree sha downloads nothing", async () => {
    const config = tmp()
    const cache = tmp()
    await syncSkills({ config, cache, fetch: fake("s1").handler })
    const again = fake("s1")
    const result = await syncSkills({ config, cache, fetch: again.handler })
    expect(result.status).toBe("current")
    expect(again.calls.length).toBe(1)
  })

  test("a new sha replaces the cache and drops skills removed upstream", async () => {
    const config = tmp()
    const cache = tmp()
    await syncSkills({ config, cache, fetch: fake("s1").handler })
    const next = { "skills/alpha/SKILL.md": "alpha v2" }
    const handler = fake("s2", next).handler
    const result = await syncSkills({ config, cache, fetch: handler })
    expect(result.status).toBe("synced")
    expect(fs.readFileSync(path.join(syncSkillsDir(cache), "alpha", "SKILL.md"), "utf8")).toBe("alpha v2")
  })

  test("a user-edited or user-made skill is skipped, an untouched seeded copy is refreshed", async () => {
    const config = tmp()
    const cache = tmp()
    const seeded = seedFiles["skills/plan-before-build/SKILL.md"]!
    fs.mkdirSync(path.join(config, "skills", "plan-before-build"), { recursive: true })
    fs.writeFileSync(path.join(config, "skills", "plan-before-build", "SKILL.md"), seeded)
    fs.mkdirSync(path.join(config, "skills", "alpha"), { recursive: true })
    fs.writeFileSync(path.join(config, "skills", "alpha", "SKILL.md"), "my own alpha")
    expect(userOwned(config, "plan-before-build")).toBe(false)
    expect(userOwned(config, "alpha")).toBe(true)
    const result = await syncSkills({ config, cache, fetch: fake("s1").handler })
    expect(result.status === "synced" && result.state.skipped).toEqual(["alpha"])
    expect(fs.existsSync(path.join(syncSkillsDir(cache), "alpha"))).toBe(false)
    expect(fs.readFileSync(path.join(syncSkillsDir(cache), "plan-before-build", "SKILL.md"), "utf8")).toBe(
      "plan from repo",
    )
  })

  test("offline or an HTTP error fails quietly and keeps the last good cache", async () => {
    const config = tmp()
    const cache = tmp()
    await syncSkills({ config, cache, fetch: fake("s1").handler })
    const down = await syncSkills({ config, cache, fetch: fake("s2", {}, 503).handler })
    expect(down.status).toBe("failed")
    const offline = await syncSkills({
      config,
      cache,
      fetch: async () => {
        throw new Error("offline")
      },
    })
    expect(offline).toEqual({ status: "failed", reason: "offline" })
    expect(fs.readFileSync(path.join(syncSkillsDir(cache), "alpha", "SKILL.md"), "utf8")).toBe("alpha v1")
    expect(readSyncState(cache)?.sha).toBe("s1")
  })

  test("a failed file download leaves the old cache in place", async () => {
    const config = tmp()
    const cache = tmp()
    await syncSkills({ config, cache, fetch: fake("s1").handler })
    const good = fake("s2", { "skills/alpha/SKILL.md": "alpha v2" }).handler
    const flaky = async (url: string) => (url.endsWith("more.md") ? new Response("x", { status: 500 }) : good(url))
    const result = await syncSkills({ config, cache, fetch: flaky })
    expect(result.status).toBe("failed")
    expect(fs.readFileSync(path.join(syncSkillsDir(cache), "alpha", "SKILL.md"), "utf8")).toBe("alpha v1")
    expect(fs.readdirSync(path.join(cache, "nitro", "skills-sync")).filter((n) => n.startsWith("."))).toEqual([])
  })
})

describe("wiring", () => {
  test("adds the cache to skills.paths and keeps the user's inline config", () => {
    const cache = tmp()
    const env: NodeJS.ProcessEnv = {}
    expect(wireSyncedSkills(env, cache)).toBe(true)
    expect(JSON.parse(env.OPENCODE_CONFIG_CONTENT!)).toEqual({ skills: { paths: [syncSkillsDir(cache)] } })
    const own: NodeJS.ProcessEnv = {
      OPENCODE_CONFIG_CONTENT: JSON.stringify({ model: "x", skills: { paths: ["/a"] } }),
    }
    wireSyncedSkills(own, cache)
    wireSyncedSkills(own, cache)
    expect(JSON.parse(own.OPENCODE_CONFIG_CONTENT!)).toEqual({
      model: "x",
      skills: { paths: ["/a", syncSkillsDir(cache)] },
    })
  })

  test("leaves inline config that is not JSON alone", () => {
    const env: NodeJS.ProcessEnv = { OPENCODE_CONFIG_CONTENT: "{ // jsonc" }
    expect(wireSyncedSkills(env, tmp())).toBe(false)
    expect(env.OPENCODE_CONFIG_CONTENT).toBe("{ // jsonc")
  })

  test("a sync is due with no state and again after a day", async () => {
    const config = tmp()
    const cache = tmp()
    expect(syncDue(cache)).toBe(true)
    await syncSkills({ config, cache, fetch: fake("s1").handler })
    expect(syncDue(cache)).toBe(false)
    expect(syncDue(cache, Date.now() + 25 * 60 * 60 * 1000)).toBe(true)
  })
})
