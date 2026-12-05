import os from "node:os"
import path from "node:path"

// The global opencode config directory: where skills, commands and memory live for this machine.
export function globalConfigDir() {
  return path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), "opencode")
}
