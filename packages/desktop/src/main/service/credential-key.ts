import { app, safeStorage } from "electron"
import { randomBytes } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

/**
 * The key that seals stored provider keys, kept in the OS keychain through Electron's safeStorage.
 *
 * The server does the sealing, so this key travels to it as NITRO_CREDENTIAL_KEY for the spawn only: it is never
 * written into the service config. A machine with no keychain (Linux without a keyring) returns undefined, and the
 * server then keeps its own private key file instead.
 */
export function credentialKey(): string | undefined {
  if (!safeStorage.isEncryptionAvailable()) return undefined

  const file = path.join(app.getPath("userData"), "credential.key")
  if (existsSync(file)) {
    try {
      return safeStorage.decryptString(readFileSync(file))
    } catch {
      // A key this machine can no longer decrypt cannot seal anything new; let the server use its own file.
      return undefined
    }
  }

  const key = randomBytes(32).toString("base64")
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, safeStorage.encryptString(key), { mode: 0o600 })

  return key
}
