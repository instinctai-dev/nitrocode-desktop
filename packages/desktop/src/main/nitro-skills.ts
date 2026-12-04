import { app } from "electron"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

// Nitro Code: copy the bundled skills into the global opencode skills folder, once per skill.
// Existing skills (including ones the user edited) are never overwritten, and removed ones stay removed
// only until the skill folder is missing again.
function copyDir(from: string, to: string) {
  fs.mkdirSync(to, { recursive: true })
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name)
    const dst = path.join(to, entry.name)
    if (entry.isDirectory()) copyDir(src, dst)
    else fs.writeFileSync(dst, fs.readFileSync(src))
  }
}

export function seedNitroSkills() {
  try {
    const source = path.join(app.getAppPath(), "resources", "nitro-skills")
    if (!fs.existsSync(source)) return
    const config = path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), "opencode", "skills")
    for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const target = path.join(config, entry.name)
      if (fs.existsSync(target)) continue
      copyDir(path.join(source, entry.name), target)
    }
  } catch (error) {
    console.error("nitro skills seed failed", error)
  }
}
