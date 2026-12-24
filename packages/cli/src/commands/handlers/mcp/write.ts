import { readFile, rename, writeFile } from "node:fs/promises"
import { applyEdits, modify } from "jsonc-parser"

/**
 * Writes one MCP server into a config file.
 *
 * The config holds provider API keys and MCP server headers, so it is written private (0600) through
 * a temporary file and renamed into place: a crash mid-write cannot leave a half-written config, and
 * the file never lands at whatever the umask gives.
 */
export async function writeServer(configPath: string, name: string, server: unknown): Promise<void> {
  const text = await readFile(configPath, "utf8").catch((error) => {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") return "{}"
    throw error
  })
  const edits = modify(text, ["mcp", "servers", name], server, {
    formattingOptions: { tabSize: 2, insertSpaces: true },
  })
  const updated = applyEdits(text, edits)
  const temporary = configPath + ".tmp"
  await writeFile(temporary, updated.endsWith("\n") ? updated : updated + "\n", { mode: 0o600 })
  await rename(temporary, configPath)
}
