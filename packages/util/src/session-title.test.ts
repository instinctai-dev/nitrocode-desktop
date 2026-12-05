import { describe, expect, test } from "bun:test"
import { SessionTitleClean } from "./session-title.js"

const clean = (raw: string) => SessionTitleClean.clean(raw, 100)

describe("session title cleaning", () => {
  test("keeps a plain title", () => {
    expect(clean("Fix the login redirect")).toBe("Fix the login redirect")
  })

  test("removes a label the model added", () => {
    expect(clean("Title: Fix the login redirect")).toBe("Fix the login redirect")
    expect(clean("العنوان: إصلاح تسجيل الدخول")).toBe("إصلاح تسجيل الدخول")
  })

  test("removes quotes, markdown and a trailing period", () => {
    expect(clean('"Fix the login redirect."')).toBe("Fix the login redirect")
    expect(clean("**Fix the login redirect**")).toBe("Fix the login redirect")
    expect(clean("## Fix the login redirect")).toBe("Fix the login redirect")
    expect(clean("«إصلاح تسجيل الدخول»")).toBe("إصلاح تسجيل الدخول")
  })

  test("takes the first non-empty line only", () => {
    expect(clean("\n\n  Fix the login redirect  \n\nHere is why: it loops.")).toBe("Fix the login redirect")
  })

  test("collapses whitespace", () => {
    expect(clean("Fix   the\tlogin  redirect")).toBe("Fix the login redirect")
  })

  test("refuses a title that names nothing", () => {
    expect(clean("New chat")).toBeUndefined()
    expect(clean("محادثة جديدة")).toBeUndefined()
    expect(clean("...")).toBeUndefined()
    expect(clean("   ")).toBeUndefined()
    expect(clean("")).toBeUndefined()
  })

  test("keeps a title in the language it was written in", () => {
    expect(clean("إصلاح تسجيل الدخول في التطبيق")).toBe("إصلاح تسجيل الدخول في التطبيق")
  })

  test("shortens a long title at a word boundary", () => {
    const title = clean("Refactor the session title generator so it stops keeping the label the model adds, and also stops answering the request itself instead of naming it")
    expect(title?.length).toBeLessThanOrEqual(100)
    expect(title?.endsWith("...")).toBe(true)
    expect(title).not.toContain("  ")
  })
})
