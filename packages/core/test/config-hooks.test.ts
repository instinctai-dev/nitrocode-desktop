import { describe, expect, test } from "bun:test"
import { ConfigHooksPlugin } from "@opencode/core/config/plugin/hooks"
import type { Entry } from "@opencode/schema/config"

const hook = (command: string, matcher?: string) => ({ command, ...(matcher === undefined ? {} : { matcher }) })
const document = (hooks: NonNullable<Entry["info"]["hooks"]>) => ({ type: "document", info: { hooks } }) as Entry

describe("hooks from opencode.json", () => {
  test("a matcher selects tools by name", () => {
    expect(ConfigHooksPlugin.matches(hook("check", "bash"), "bash")).toBe(true)
    expect(ConfigHooksPlugin.matches(hook("check", "edit|write"), "write")).toBe(true)
    expect(ConfigHooksPlugin.matches(hook("check", "bash"), "edit")).toBe(false)
  })

  test("a hook without a matcher watches every tool", () => {
    expect(ConfigHooksPlugin.matches(hook("check"), "read")).toBe(true)
  })

  test("an invalid matcher matches nothing instead of throwing", () => {
    expect(ConfigHooksPlugin.matches(hook("check", "["), "bash")).toBe(false)
  })

  test("documents add their hooks, lowest priority first", () => {
    const resolved = ConfigHooksPlugin.resolve([
      document({ PreToolUse: [hook("from-user")] }),
      document({ PreToolUse: [hook("from-project")], PostToolUse: [hook("after-project")] }),
    ])
    expect(resolved.pre.map((item) => item.command)).toEqual(["from-user", "from-project"])
    expect(resolved.post.map((item) => item.command)).toEqual(["after-project"])
  })

  test("a document without hooks contributes nothing", () => {
    const resolved = ConfigHooksPlugin.resolve([{ type: "document", info: {} } as Entry])
    expect(resolved.pre).toEqual([])
    expect(resolved.post).toEqual([])
  })
})
