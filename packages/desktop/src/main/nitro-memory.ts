import { app } from "electron"
import fs from "node:fs"
import path from "node:path"
import { globalConfigDir } from "./nitro-paths"

// Nitro Code: put the starter memory file and the /memory command in the global config the first
// time the app runs. Nothing is overwritten, so a file the user edited is never replaced.
export function seedNitroMemory() {
  try {
    const source = path.join(app.getAppPath(), "resources", "nitro-memory")

    if (!fs.existsSync(source)) return
    const config = globalConfigDir()
    seed(path.join(source, "MEMORY.md"), path.join(config, "memory", "MEMORY.md"))
    seed(path.join(source, "command", "memory.md"), path.join(config, "command", "memory.md"))
  } catch (error) {
    console.error("nitro memory seed failed", error)
  }
}

function seed(from: string, to: string) {
  if (fs.existsSync(to)) return

  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.writeFileSync(to, fs.readFileSync(from))
}
