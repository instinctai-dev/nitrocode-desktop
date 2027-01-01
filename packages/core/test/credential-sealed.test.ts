import { describe, expect, test } from "bun:test"
import { mkdtempSync, statSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { CredentialSealed } from "@opencode/core/credential/sealed"

const dir = () => mkdtempSync(path.join(tmpdir(), "nitro-sealed-"))

const withKey = (value: string | undefined, run: () => void) => {
  const previous = process.env.NITRO_CREDENTIAL_KEY
  if (value === undefined) delete process.env.NITRO_CREDENTIAL_KEY
  else process.env.NITRO_CREDENTIAL_KEY = value
  try {
    run()
  } finally {
    if (previous === undefined) delete process.env.NITRO_CREDENTIAL_KEY
    else process.env.NITRO_CREDENTIAL_KEY = previous
  }
}

describe("credentials sealed at rest", () => {
  test("what is sealed opens back to the same value", () => {
    const key = CredentialSealed.key(dir())
    const value = { type: "api", key: "sk-or-v1-not-a-real-key" }
    const sealed = CredentialSealed.seal(key, value)

    expect(CredentialSealed.isSealed(sealed)).toBe(true)
    expect(sealed).not.toContain("sk-or-v1-not-a-real-key")
    expect(CredentialSealed.open(key, sealed)).toEqual(value)
  })

  test("a different key cannot open it", () => {
    const sealed = CredentialSealed.seal(CredentialSealed.key(dir()), { type: "api", key: "x" })
    expect(() => CredentialSealed.open(CredentialSealed.key(dir()), sealed)).toThrow()
  })

  test("tampering is detected instead of decoded", () => {
    const key = CredentialSealed.key(dir())
    const [version, iv, tag, ciphertext] = CredentialSealed.seal(key, { type: "api", key: "x" }).split(":")
    const bytes = Buffer.from(ciphertext, "base64")
    bytes[0] ^= 0xff
    expect(() => CredentialSealed.open(key, [version, iv, tag, bytes.toString("base64")].join(":"))).toThrow()
  })

  test("a plain object is not mistaken for a sealed one", () => {
    expect(CredentialSealed.isSealed({ type: "api", key: "x" })).toBe(false)
    expect(CredentialSealed.isSealed("sk-or-v1-not-sealed")).toBe(false)
  })

  test("the key file is private and reused", () => {
    const data = dir()
    const first = CredentialSealed.key(data)

    expect(statSync(path.join(data, "credential.key")).mode & 0o777).toBe(0o600)
    expect(CredentialSealed.key(data)).toEqual(first)
  })

  test("a key passed down by the desktop wins over the file", () => {
    const passed = Buffer.alloc(32, 7)
    withKey(passed.toString("base64"), () => {
      expect(CredentialSealed.key(dir())).toEqual(passed)
    })
  })

  test("a passed key of the wrong length is refused", () => {
    withKey(Buffer.alloc(16, 1).toString("base64"), () => {
      expect(() => CredentialSealed.key(dir())).toThrow()
    })
  })
})
