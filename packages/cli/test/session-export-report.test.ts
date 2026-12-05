import { describe, expect, it } from "bun:test"
import { renderHtml, type ReportData } from "../src/commands/handlers/session/report"

const payload = (overrides: Record<string, unknown> = {}) =>
  ({
    info: {
      id: "ses_report",
      projectID: "prj_test",
      location: { directory: "/home/mo/work/shop" },
      cost: 0.0123,
      tokens: { input: 1200, output: 340, reasoning: 0, cache: { read: 0, write: 0 } },
      time: { created: Date.UTC(2026, 11, 5, 9, 30), updated: Date.UTC(2026, 11, 5, 9, 45) },
      title: "Fix the checkout button",
      outcome: "succeeded",
      ...overrides,
    },
    messages: [
      {
        id: "msg_1",
        type: "user",
        time: { created: Date.UTC(2026, 11, 5, 9, 30) },
        text: "الزرار مش شغال على الموبايل",
        files: [],
        agents: [],
        skills: [],
      },
      {
        id: "msg_2",
        type: "assistant",
        agent: "build",
        model: { providerID: "openrouter", id: "nemotron-3-ultra" },
        time: { created: Date.UTC(2026, 11, 5, 9, 31) },
        content: [
          { type: "reasoning", text: "hidden thinking" },
          { type: "text", text: "Fixed the tap target and pushed a commit." },
          {
            type: "tool",
            id: "call_1",
            name: "bash",
            state: {
              status: "completed",
              input: { command: "git push" },
              content: [{ type: "text", text: "SECRET-TOKEN-abc123" }],
            },
          },
        ],
        cost: 0,
        tokens: { input: 1200, output: 340, reasoning: 0, cache: { read: 0, write: 0 } },
        finish: "stop",
      },
      {
        id: "msg_3",
        type: "synthetic",
        time: { created: Date.UTC(2026, 11, 5, 9, 32) },
        text: "Rate limited on google/gemma-4-31b-it:free. Continuing on nemotron-3-ultra, which is free.",
      },
    ],
  }) as unknown as ReportData

describe("session export html report", () => {
  it("renders the session and its messages as one self-contained file", () => {
    const html = renderHtml(payload())
    expect(html.startsWith("<!doctype html>")).toBe(true)
    expect(html).toContain("Fix the checkout button")
    expect(html).toContain("الزرار مش شغال على الموبايل")
    expect(html).toContain("Fixed the tap target and pushed a commit.")
    expect(html).toContain("Rate limited on google/gemma-4-31b-it:free")
    expect(html).toContain("nemotron-3-ultra")
    expect(html).toContain("$0.0123")
    // No scripts and no external assets: the file must open with the network off.
    expect(html).not.toContain("<script")
    expect(html).not.toMatch(/https?:\/\//)
  })

  it("keeps tool inputs and outputs out of a report meant to be handed to someone else", () => {
    const html = renderHtml(payload())
    expect(html).toContain("bash")
    expect(html).not.toContain("SECRET-TOKEN-abc123")
    expect(html).not.toContain("git push")
  })

  it("escapes text so a transcript cannot inject markup", () => {
    const html = renderHtml(
      payload({
        title: "<img src=x onerror=alert(1)>",
      }),
    )
    expect(html).not.toContain("<img src=x")
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;")
  })

  it("falls back to the session id when the session has no title", () => {
    const html = renderHtml(payload({ title: undefined }))
    expect(html).toContain("<title>ses_report</title>")
  })
})
