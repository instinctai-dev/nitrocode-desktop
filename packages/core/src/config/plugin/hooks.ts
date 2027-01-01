export * as ConfigHooksPlugin from "./hooks.js"

import { define } from "@opencode/plugin/effect/plugin"
import type { Entry } from "@opencode/schema/config"
import { Tool } from "@opencode/schema/tool"
import type { ConfigHooks } from "@opencode/schema/config/hooks"
import { AppProcess } from "@opencode/util/process"
import { Duration, Effect } from "effect"
import { ChildProcess } from "effect/process"
import { Config } from "../../config.js"
import { Location } from "../../location.js"
import { ConfigEntryObserver } from "./entry-observer.js"

const DEFAULT_TIMEOUT_SECONDS = 60

/** A hook's matcher is a regular expression over the tool name. No matcher matches every tool. */
export function matches(hook: ConfigHooks.Hook, tool: string) {
  if (hook.matcher === undefined) return true
  try {
    return new RegExp(hook.matcher).test(tool)
  } catch {
    return false
  }
}

/**
 * Hooks from every config document apply, lowest priority first, so a project adds its own rules to the user's
 * instead of replacing them.
 */
export function resolve(entries: readonly Entry[]) {
  const result = { pre: [] as ConfigHooks.Hook[], post: [] as ConfigHooks.Hook[] }
  for (const entry of entries) {
    if (entry.type !== "document") continue
    const hooks = entry.info.hooks
    if (!hooks) continue
    result.pre.push(...(hooks.PreToolUse ?? []))
    result.post.push(...(hooks.PostToolUse ?? []))
  }
  return result
}

export const Plugin = define({
  id: "opencode.config.hooks",
  effect: Effect.fn(function* (ctx) {
    const config = yield* Config.Service
    const processes = yield* AppProcess.Service
    const location = yield* Location.Service
    const loaded = yield* ConfigEntryObserver.observe(config, ctx.event, Effect.void)
    const hooks = () => resolve(loaded.entries)

    // A hook reads the call as JSON on stdin. Its exit code decides: 0 continues, anything else blocks the call and
    // its output becomes the reason the model sees. A hook that fails to start or runs out of time continues the
    // call, so a broken hook cannot wedge the tool it watches.
    const run = (hook: ConfigHooks.Hook, payload: unknown) =>
      processes
        .run(ChildProcess.make("sh", ["-c", hook.command], { cwd: location.directory }), {
          stdin: JSON.stringify(payload),
          combineOutput: true,
          timeout: Duration.seconds(hook.timeout ?? DEFAULT_TIMEOUT_SECONDS),
        })
        .pipe(
          Effect.map((result) => ({ exitCode: result.exitCode, output: result.output?.toString().trim() ?? "" })),
          Effect.orElseSucceed(() => undefined),
        )

    yield* ctx.tool.hook("execute.before", (event) =>
      Effect.gen(function* () {
        for (const hook of hooks().pre) {
          if (!matches(hook, event.tool)) continue
          const result = yield* run(hook, {
            hook: "PreToolUse",
            tool: event.tool,
            input: event.input,
            session: event.sessionID,
            agent: event.agent,
            call: event.id,
          })
          if (result === undefined || result.exitCode === 0) continue
          return yield* new Tool.Error({
            message: `A PreToolUse hook blocked ${event.tool}: ${result.output || `exit ${result.exitCode}`}`,
          })
        }
      }),
    )

    // PostToolUse hooks see what the call produced and run for their own effect: formatting, linting, notifications.
    // They cannot change the result, so their output is logged rather than handed back to the model.
    yield* ctx.tool.hook("execute.after", (event) =>
      Effect.gen(function* () {
        for (const hook of hooks().post) {
          if (!matches(hook, event.tool)) continue
          const result = yield* run(hook, {
            hook: "PostToolUse",
            tool: event.tool,
            input: event.input,
            session: event.sessionID,
            agent: event.agent,
            call: event.id,
            status: event.status,
          })
          if (result === undefined || result.exitCode === 0) continue
          yield* Effect.logWarning(`PostToolUse hook failed (exit ${result.exitCode}): ${result.output}`)
        }
      }),
    )
  }),
})
