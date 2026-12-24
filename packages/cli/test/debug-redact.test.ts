import { describe, expect, test } from "bun:test"
import { redactConfig } from "../src/commands/handlers/debug/redact"

// Assembled at runtime so no credential-shaped literal lands in the repository.
const fake = (prefix: string, body: string) => prefix + body

describe("debug redaction", () => {
  test("redacts a field whose name says it is a secret", () => {
    expect(redactConfig({ provider: { apiKey: "anything" } })).toEqual({ provider: { apiKey: "***" } })
  })

  test("redacts a credential pasted into a value with an innocent name", () => {
    const key = fake("sk-proj-", "abcdefghijklmnop123456")
    const out = redactConfig({ note: `my key is ${key}`, other: "plain" }) as Record<string, string>
    expect(out.note).toBe("***")
    expect(out.other).toBe("plain")
  })

  test("catches the other common shapes", () => {
    const token = fake("ghp_", "abcdefghijklmnopqrstuvwxyz0123456789")
    const out = redactConfig({ a: token, b: fake("AKIA", "IOSFODNN7EXAMPLE") }) as Record<string, string>
    expect(out.a).toBe("***")
    expect(out.b).toBe("***")
  })

  test("leaves ordinary prose alone", () => {
    const out = redactConfig({ note: "the key is under the mat", path: "/home/mo/project" }) as Record<string, string>
    expect(out.note).toBe("the key is under the mat")
    expect(out.path).toBe("/home/mo/project")
  })

  test("still redacts URL credentials and header subtrees", () => {
    const out = redactConfig({
      url: "https://user:pass@example.com/x",
      headers: { "X-Custom": "opaque" },
    }) as Record<string, unknown>
    expect(out.url).toBe("***")
    expect(out.headers).toEqual({ "X-Custom": "***" })
  })
})
