import { describe, expect, test } from "bun:test"
import { FreeModel } from "@opencode/schema/free-model"

const model = (providerID: string, id: string, price = 1) => ({
  providerID,
  id,
  cost: [{ input: price, output: price }],
})

describe("FreeModel", () => {
  test("a catalog price of zero, a :free id and a known free tier all count as free", () => {
    expect(FreeModel.isFree(model("opencode", "some-model", 0))).toBe(true)
    expect(FreeModel.isFree(model("openrouter", "google/gemma-4-31b-it:free"))).toBe(true)
    expect(FreeModel.isFree(model("groq", "llama-3.3-70b-versatile"))).toBe(true)
    expect(FreeModel.isFree(model("anthropic", "claude-sonnet-4"))).toBe(false)
  })

  test("a model with no price listed is not free by accident", () => {
    expect(FreeModel.costsNothing([])).toBe(false)
  })

  test("walks the free chain in its own order", () => {
    const choice = FreeModel.choose({
      available: [model("anthropic", "claude-sonnet-4"), model("groq", "llama-3.3-70b-versatile"), model("google", "gemini-2.5-flash")],
      failed: { providerID: "opencode", id: "big-pickle" },
      exclude: new Set<string>(),
      allowPaid: false,
    })
    expect(choice?.providerID).toBe("google")
  })

  test("never offers the model that just failed or one already left", () => {
    const choice = FreeModel.choose({
      available: [model("google", "gemini-2.5-flash"), model("groq", "llama-3.3-70b-versatile")],
      failed: { providerID: "google", id: "gemini-2.5-flash" },
      exclude: new Set(["groq/llama-3.3-70b-versatile"]),
      allowPaid: false,
    })
    expect(choice).toBeUndefined()
  })

  test("keeps a paid model out unless paid models were allowed", () => {
    const input = {
      available: [model("anthropic", "claude-sonnet-4")],
      failed: { providerID: "opencode", id: "big-pickle" },
      exclude: new Set<string>(),
    }
    expect(FreeModel.choose({ ...input, allowPaid: false })).toBeUndefined()
    expect(FreeModel.choose({ ...input, allowPaid: true })?.id).toBe("claude-sonnet-4")
  })

  test("follows the person's own order before the built-in chain", () => {
    const choice = FreeModel.choose({
      available: [model("google", "gemini-2.5-flash"), model("groq", "llama-3.3-70b-versatile")],
      failed: { providerID: "opencode", id: "big-pickle" },
      exclude: new Set<string>(),
      models: [{ providerID: "groq", model: "llama-3.3-70b-versatile" }],
      allowPaid: false,
    })
    expect(choice?.providerID).toBe("groq")
  })
})
