export * as ConfigHooks from "./hooks.js"

import { Schema } from "effect"
import { optional } from "../schema.js"

// A hook is a shell command the harness runs around a tool call. It reads the call as JSON on stdin and answers with
// its exit code: 0 lets the call continue, anything else blocks it and hands the hook's output back to the model as
// the tool result. The shape follows Claude Code's hooks so a configuration can move between the two.
export class Hook extends Schema.Class<Hook>("Config.Hooks.Hook")({
  matcher: Schema.String.pipe(optional).annotate({
    description:
      "Tool names this hook applies to, as a regular expression: 'bash', 'edit|write', or '.*' for every tool. Omitted matches every tool.",
  }),
  command: Schema.String.annotate({
    description: "Shell command to run. Exit code 0 continues the tool call; any other exit code blocks it.",
  }),
  timeout: Schema.Number.pipe(optional).annotate({
    description: "Seconds before the hook is killed and the tool call continues as if it exited 0. Default 60.",
  }),
}) {}

export class Info extends Schema.Class<Info>("Config.Hooks")({
  PreToolUse: Schema.Array(Hook).pipe(optional).annotate({
    description:
      "Hooks that run before a tool call, including shell commands (the bash tool) and file edits (edit and write). A non-zero exit blocks the call.",
  }),
  PostToolUse: Schema.Array(Hook).pipe(optional).annotate({
    description:
      "Hooks that run after a tool call succeeds. Their output is added to what the model sees; they cannot undo the call.",
  }),
}) {}
