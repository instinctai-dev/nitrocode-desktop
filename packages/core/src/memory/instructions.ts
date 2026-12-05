export * as MemoryInstructions from "./instructions.js"

import path from "path"
import { createPatch } from "diff"
import { Context, Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "@opencode/util/effect/app-node"
import { FSUtil } from "@opencode/util/fs-util"
import { Global } from "@opencode/util/global"
import { Instructions } from "../instructions/index.js"
import { Location } from "../location.js"

/**
 * Memory is guidance the model carries into every request, so a file larger than this is cut and
 * the rest is left in the file, named by path, instead of being pasted into the prompt.
 */
export const MAX_CHARS = 8_000

/** What the user knows about themselves and their work, shared by every project. */
export const personalPath = (config: string) => path.join(config, "memory", "MEMORY.md")

/** What is worth remembering about one project, kept inside the project so it travels with it. */
export const projectPath = (directory: string) => path.join(directory, ".opencode", "MEMORY.md")

const File = Schema.Struct({
  path: Schema.String,
  label: Schema.String,
  content: Schema.String,
  truncated: Schema.Boolean,
})
const Files = Schema.Array(File)
type File = typeof File.Type

const GUIDANCE = [
  "## Keeping memory up to date",
  "- Save durable things as you work, without being asked: facts about the user, their preferences and corrections, decisions and the reason behind them, what was done and what is still open.",
  "- Personal memory holds anything true across projects. Project memory holds what only matters here: what this project is for, decisions taken in it, what changed, and open threads.",
  "- Add to the file with the edit or write tool, one short line per fact, under the right heading. Keep existing lines instead of rewriting the file.",
  "- Keep each file under about 150 lines. When one grows past that, move detail into a sibling file (memory/<topic>.md next to personal memory, .opencode/memory/<topic>.md for the project) and leave a one-line pointer to it.",
  "- Never write secrets, keys, tokens or passwords. Do not repeat what the code or AGENTS.md already says.",
  "- When something in memory turns out to be wrong or stale, fix or delete it in the same session you find out.",
].join("\n")

const block = (file: File) =>
  [
    `## ${file.label} — ${file.path}`,
    file.content,
    ...(file.truncated ? [`Only the first ${MAX_CHARS} characters are shown. Read ${file.path} for the rest.`] : []),
  ].join("\n")

const render = (files: ReadonlyArray<File>) =>
  [
    "# Memory",
    "You keep a memory in plain markdown files so work survives across sessions. What follows was written in earlier sessions; rely on it unless the user, the code or a newer instruction says otherwise.",
    ...files.map(block),
    GUIDANCE,
  ].join("\n\n")

const changed = (previous: ReadonlyArray<File>, current: ReadonlyArray<File>) => {
  const changes = Instructions.diffByKey(
    previous,
    current,
    (file) => file.path,
    (before, after) => before.content !== after.content,
  )
  const parts = [
    ...changes.removed.map((file) => `${file.label} (${file.path}) no longer exists, so its contents no longer apply.`),
    ...changes.added.map((file) => `This memory file now applies:\n\n${block(file)}`),
    ...changes.changed.map(({ previous: before, current: after }) => {
      const patch = createPatch(after.path, before.content, after.content, "", "", { context: 3 })
      const diff = [
        `Your memory file ${after.path} changed. Here's the diff:`,
        "```diff",
        patch.slice(patch.indexOf("@@")).trimEnd(),
        "```",
      ].join("\n")
      const replacement = `Your memory file ${after.path} now reads:\n\n${block(after)}`
      return diff.length < replacement.length ? diff : replacement
    }),
  ]
  return parts.length === 0 ? undefined : parts.join("\n\n")
}

export interface Interface {
  /** Reads the personal and project memory files that apply to this Location. */
  readonly load: () => Effect.Effect<Instructions.List>
}

export class Service extends Context.Service<Service, Interface>()("@opencode/MemoryInstructions") {}

const layer = Layer.effect(
  Service,
  Effect.gen(function* () {
    const fs = yield* FSUtil.Service
    const global = yield* Global.Service
    const location = yield* Location.Service

    const read = (target: string, label: string) =>
      fs.readFileStringSafe(target).pipe(
        Effect.orElseSucceed(() => undefined),
        Effect.map((content) => {
          const text = content?.trim()
          if (text === undefined || text.length === 0) return undefined
          return {
            path: target,
            label,
            content: text.slice(0, MAX_CHARS),
            truncated: text.length > MAX_CHARS,
          }
        }),
      )

    return Service.of({
      load: Effect.fn("MemoryInstructions.load")(function* () {
        const files = (yield* Effect.all(
          [
            read(personalPath(global.config), "Personal memory"),
            read(projectPath(location.project.directory), "Project memory"),
          ],
          { concurrency: "unbounded" },
        )).flatMap((file) => (file === undefined ? [] : [file]))
        return Instructions.make<ReadonlyArray<File>>({
          key: Instructions.Key.make("nitro/memory"),
          codec: Schema.toCodecJson(Files),
          read: Effect.succeed(files.length === 0 ? Instructions.removed : files),
          render: {
            initial: render,
            changed,
            removed: () => "Your memory files are no longer available. Do not rely on anything you remember from them.",
          },
        })
      }),
    })
  }),
)

export const node = makeLocationNode({ service: Service, layer, deps: [FSUtil.node, Global.node, Location.node] })
