import { describe, expect, test } from "bun:test"
import { closeTab, fileBadge, fileLabel, lineCount, openTab, previewUrl } from "./model"

describe("previewUrl", () => {
  test("a bare port or :port means localhost", () => {
    expect(previewUrl("5173")).toBe("http://localhost:5173/")
    expect(previewUrl(":3000")).toBe("http://localhost:3000/")
  })

  test("a bare host gets http and keeps its path", () => {
    expect(previewUrl("localhost:8080/app")).toBe("http://localhost:8080/app")
    expect(previewUrl("127.0.0.1:4173")).toBe("http://127.0.0.1:4173/")
  })

  test("https stays https", () => {
    expect(previewUrl("https://example.com")).toBe("https://example.com/")
  })

  test("refuses other schemes and empty input", () => {
    expect(previewUrl("")).toBeUndefined()
    expect(previewUrl("   ")).toBeUndefined()
    expect(previewUrl("javascript:alert(1)")).toBeUndefined()
    expect(previewUrl("file:///etc/passwd")).toBeUndefined()
    expect(previewUrl("data:text/html,hi")).toBeUndefined()
  })
})

describe("tabs", () => {
  test("opening selects, and opening twice does not duplicate", () => {
    const a = openTab({ open: [], active: undefined }, "a.ts")
    const b = openTab(a, "b.ts")
    const again = openTab(b, "a.ts")

    expect(again).toEqual({ open: ["a.ts", "b.ts"], active: "a.ts" })
  })

  test("closing the active tab picks the right neighbour, then the left", () => {
    const tabs = { open: ["a", "b", "c"], active: "b" }

    expect(closeTab(tabs, "b")).toEqual({ open: ["a", "c"], active: "c" })
    expect(closeTab({ open: ["a", "c"], active: "c" }, "c")).toEqual({ open: ["a"], active: "a" })
    expect(closeTab({ open: ["a"], active: "a" }, "a")).toEqual({ open: [], active: undefined })
  })

  test("closing an inactive tab keeps the active one", () => {
    expect(closeTab({ open: ["a", "b"], active: "a" }, "b")).toEqual({ open: ["a"], active: "a" })
  })

  test("closing an unknown tab changes nothing", () => {
    const tabs = { open: ["a"], active: "a" }

    expect(closeTab(tabs, "z")).toBe(tabs)
  })
})

describe("labels", () => {
  test("splits a path", () => {
    expect(fileLabel("src/app.js")).toEqual({ name: "app.js", dir: "src", ext: "js" })
    expect(fileLabel("Makefile")).toEqual({ name: "Makefile", dir: "", ext: "" })
    expect(fileLabel(".gitignore").ext).toBe("")
  })

  test("badges", () => {
    expect(fileBadge("a/b.tsx")).toBe("TSX")
    expect(fileBadge("README")).toBe("TXT")
  })

  test("line count ignores a final newline", () => {
    expect(lineCount("")).toBe(0)
    expect(lineCount("a\nb")).toBe(2)
    expect(lineCount("a\nb\n")).toBe(2)
  })
})
