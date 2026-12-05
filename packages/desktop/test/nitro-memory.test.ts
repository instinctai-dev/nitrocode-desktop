import { describe, expect, test } from "bun:test"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { memoryFiles, seedMemoryFiles } from "../src/main/nitro-memory-seed"

const resources = path.join(import.meta.dir, "..", "resources", "nitro-memory")

function tmp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "nitro-memory-"))
}

describe("nitro memory resources", () => {
  test("ships a starter memory file and the memory command", () => {
    for (const file of memoryFiles) {
      const full = path.join(resources, file.from)
      expect(fs.existsSync(full)).toBe(true)
      expect(fs.readFileSync(full, "utf8").trim().length).toBeGreaterThan(0)
    }
  })

  test("the memory command names both memory files", () => {
    const text = fs.readFileSync(path.join(resources, "command", "memory.md"), "utf8")
    expect(text).toContain("~/.config/opencode/memory/MEMORY.md")
    expect(text).toContain(".opencode/MEMORY.md")
  })
})

describe("seedMemoryFiles", () => {
  test("copies both files into an empty config, byte for byte", () => {
    const config = tmp()
    seedMemoryFiles(resources, config)

    for (const file of memoryFiles) {
      const copied = fs.readFileSync(path.join(config, file.to))
      expect(copied.equals(fs.readFileSync(path.join(resources, file.from)))).toBe(true)
    }
  })

  test("never overwrites a memory file the user already has", () => {
    const config = tmp()
    const mine = path.join(config, "memory", "MEMORY.md")
    fs.mkdirSync(path.dirname(mine), { recursive: true })
    fs.writeFileSync(mine, "- I keep my own notes here.\n")

    seedMemoryFiles(resources, config)

    expect(fs.readFileSync(mine, "utf8")).toBe("- I keep my own notes here.\n")
  })

  test("fills in only what is missing", () => {
    const config = tmp()
    const command = path.join(config, "command", "memory.md")
    fs.mkdirSync(path.dirname(command), { recursive: true })
    fs.writeFileSync(command, "my own /memory command\n")

    seedMemoryFiles(resources, config)

    expect(fs.readFileSync(command, "utf8")).toBe("my own /memory command\n")
    expect(fs.existsSync(path.join(config, "memory", "MEMORY.md"))).toBe(true)
  })

  test("a second run changes nothing", () => {
    const config = tmp()
    seedMemoryFiles(resources, config)
    const first = fs.readFileSync(path.join(config, "memory", "MEMORY.md"), "utf8")
    fs.writeFileSync(path.join(config, "memory", "MEMORY.md"), first + "- added later\n")

    seedMemoryFiles(resources, config)

    expect(fs.readFileSync(path.join(config, "memory", "MEMORY.md"), "utf8")).toBe(first + "- added later\n")
  })
})
