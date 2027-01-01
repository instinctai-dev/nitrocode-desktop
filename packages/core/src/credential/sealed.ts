export * as CredentialSealed from "./sealed.js"

import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto"
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

/** A sealed credential: `v1:<iv>:<tag>:<ciphertext>`, each part base64. */
export type Sealed = string

const VERSION = "v1"
const PREFIX = `${VERSION}:`
const FILE = "credential.key"
const LENGTH = 32

export const isSealed = (value: unknown): value is Sealed => typeof value === "string" && value.startsWith(PREFIX)

/**
 * The key that seals stored credentials. The desktop app keeps one in the OS keychain and passes it down; a CLI
 * install keeps a private key file next to its data. Either way the key never lands in the database with the
 * credentials it protects.
 */
export function key(data: string) {
  const passed = process.env.NITRO_CREDENTIAL_KEY
  if (passed !== undefined && passed !== "") {
    const bytes = Buffer.from(passed, "base64")
    if (bytes.length !== LENGTH) throw new Error("NITRO_CREDENTIAL_KEY must be 32 base64-encoded bytes")
    return bytes
  }

  const file = path.join(data, FILE)
  if (existsSync(file)) return Buffer.from(readFileSync(file, "utf8").trim(), "base64")

  const bytes = randomBytes(LENGTH)
  mkdirSync(data, { recursive: true })
  writeFileSync(file, `${bytes.toString("base64")}\n`, { mode: 0o600 })
  chmodSync(file, 0o600)

  return bytes
}

export function seal(key: Buffer, value: unknown): Sealed {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", key, iv)
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()])

  return [
    VERSION,
    iv.toString("base64"),
    cipher.getAuthTag().toString("base64"),
    ciphertext.toString("base64"),
  ].join(":")
}

export function open(key: Buffer, sealed: Sealed): unknown {
  const [version, iv, tag, ciphertext] = sealed.split(":")
  if (version !== VERSION || !iv || !tag || ciphertext === undefined)
    throw new Error("a sealed credential is not in the v1 format")

  const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64"))
  decipher.setAuthTag(Buffer.from(tag, "base64"))

  return JSON.parse(
    Buffer.concat([decipher.update(Buffer.from(ciphertext, "base64")), decipher.final()]).toString("utf8"),
  )
}
