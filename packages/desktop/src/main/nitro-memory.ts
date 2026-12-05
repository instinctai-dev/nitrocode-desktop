import { app } from "electron"
import fs from "node:fs"
import path from "node:path"
import { globalConfigDir } from "./nitro-paths"
import { seedMemoryFiles } from "./nitro-memory-seed"

// Nitro Code: put the starter memory file and the /memory command in the global config the first
// time the app runs. Nothing is overwritten, so a file the user edited is never replaced.
export function seedNitroMemory() {
  try {
    const source = path.join(app.getAppPath(), "resources", "nitro-memory")

    if (!fs.existsSync(source)) return
    seedMemoryFiles(source, globalConfigDir())
  } catch (error) {
    console.error("nitro memory seed failed", error)
  }
}
