# Hooks

Hooks are shell commands Nitro Code runs around tool calls, configured in `opencode.json`. They follow Claude Code's
shape, so a hooks block from a Claude Code project works here.

```json
{
  "hooks": {
    "PreToolUse": [
      { "matcher": "bash", "command": "~/.nitro/hooks/block-rm.sh", "timeout": 10 }
    ],
    "PostToolUse": [
      { "matcher": "edit|write", "command": "bun run format" }
    ]
  }
}
```

- `matcher` is a regular expression over the tool name (`bash`, `edit`, `write`, …). Leave it out to match every tool.
- `timeout` is seconds, default 60.

## What a hook receives

The tool call as JSON on stdin:

```json
{
  "hook": "PreToolUse",
  "tool": "bash",
  "input": { "command": "rm -rf build" },
  "session": "ses_…",
  "agent": "build",
  "call": "call_…"
}
```

PostToolUse adds `"status": "completed"` or `"status": "error"`.

## What its exit code means

- **0** — continue. The call runs as usual.
- **anything else** — a PreToolUse hook blocks the call, and the hook's output is returned to the model as the reason.
  A PostToolUse hook cannot undo a call that already ran, so a failure there is logged and the result stands.

A hook that cannot start, or that runs past its timeout, continues the call: a broken hook must not wedge the tool it
watches.

## Scope

Hooks come from every config document that defines them, lowest priority first, so a project adds to the user's rules.
`PreToolUse` sees every tool, including `bash` and the file tools; `PostToolUse` sees what the call produced.
