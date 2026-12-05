import { describe, expect, test } from "bun:test"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { seedNitro } from "../../src/nitro/seed"
import { seedFiles } from "../../src/nitro/seed-data"

const resources = path.resolve(import.meta.dirname, "../../../desktop/resources")
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "nitro-seed-"))

describe("seedNitro", () => {
  test("seed data matches the desktop resources, so the CLI and the app seed the same thing", () => {
    for (const [key, content] of Object.entries(seedFiles)) {
      const file = key.startsWith("skills/")
        ? path.join(resources, "nitro-skills", key.slice("skills/".length))
        : key === "memory/MEMORY.md"
          ? path.join(resources, "nitro-memory", "MEMORY.md")
          : path.join(resources, "nitro-memory", "command", "memory.md")
      expect(fs.readFileSync(file, "utf8")).toBe(content)
    }
  })

  test("a clean config gets every skill, MEMORY.md and the /memory command", () => {
    const config = tmp()
    const result = seedNitro(config)
    const bundled = fs.readdirSync(path.join(resources, "nitro-skills")).sort()
    expect(result.skills.sort()).toEqual(bundled)
    for (const name of bundled) expect(fs.existsSync(path.join(config, "skills", name, "SKILL.md"))).toBe(true)
    expect(fs.existsSync(path.join(config, "memory", "MEMORY.md"))).toBe(true)
    expect(fs.existsSync(path.join(config, "command", "memory.md"))).toBe(true)
  })

  test("never overwrites a skill folder, MEMORY.md or command the user already has", () => {
    const config = tmp()
    fs.mkdirSync(path.join(config, "skills", "writing-plans"), { recursive: true })
    fs.writeFileSync(path.join(config, "skills", "writing-plans", "SKILL.md"), "mine")
    fs.mkdirSync(path.join(config, "memory"), { recursive: true })
    fs.writeFileSync(path.join(config, "memory", "MEMORY.md"), "my memory")
    const result = seedNitro(config)
    expect(fs.readFileSync(path.join(config, "skills", "writing-plans", "SKILL.md"), "utf8")).toBe("mine")
    expect(fs.readdirSync(path.join(config, "skills", "writing-plans"))).toEqual(["SKILL.md"])
    expect(fs.readFileSync(path.join(config, "memory", "MEMORY.md"), "utf8")).toBe("my memory")
    expect(result.skills).not.toContain("writing-plans")
    expect(result.files).toEqual(["command/memory.md"])
  })

  test("leaves skills the user added themselves alone and seeds nothing twice", () => {
    const config = tmp()
    fs.mkdirSync(path.join(config, "skills", "my-own"), { recursive: true })
    fs.writeFileSync(path.join(config, "skills", "my-own", "SKILL.md"), "own")
    seedNitro(config)
    expect(fs.readFileSync(path.join(config, "skills", "my-own", "SKILL.md"), "utf8")).toBe("own")
    const again = seedNitro(config)
    expect(again).toEqual({ skills: [], files: [] })
  })
})
