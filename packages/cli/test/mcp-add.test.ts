import { describe, expect, test } from "bun:test"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { writeServer } from "../src/commands/handlers/mcp/write"

describe("mcp add writes the config", () => {
  test("private, atomically, and the server lands in it", async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), "nitro-mcp-add-"))
    const configPath = path.join(root, "opencode.jsonc")
    await fs.writeFile(configPath, "{\n  // mine\n}\n", "utf8")

    await writeServer(configPath, "demo", { command: ["echo", "hi"] })

    const text = await fs.readFile(configPath, "utf8")
    expect(text).toContain("demo")
    expect(text).toContain("// mine")
    expect((await fs.stat(configPath)).mode & 0o777).toBe(0o600)
    expect(await fs.readdir(root)).toEqual(["opencode.jsonc"])
  })

  test("creates the file when it does not exist yet", async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), "nitro-mcp-add-"))
    const configPath = path.join(root, "opencode.json")
    await writeServer(configPath, "demo", { url: "https://example.com/mcp" })
    const text = await fs.readFile(configPath, "utf8")
    expect(text).toContain("demo")
    expect((await fs.stat(configPath)).mode & 0o777).toBe(0o600)
  })
})
