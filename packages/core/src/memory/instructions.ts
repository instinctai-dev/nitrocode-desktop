export * as MemoryInstructions from "./instructions.js"

import path from "path"
import { createPatch } from "diff"
import { Context, DateTime, Effect, Layer, Schema } from "effect"
import { makeLocationNode } from "@opencode/util/effect/app-node"
import { FSUtil } from "@opencode/util/fs-util"
import { Global } from "@opencode/util/global"
import { Instructions } from "../instructions/index.js"
import { Location } from "../location.js"
import { AbsolutePath } from "../schema.js"
import { SessionStore } from "../session/store.js"
import type { Session } from "@opencode/schema/session"

/**
 * Memory is guidance the model carries into every request, so a file larger than this is cut and
 * the rest is left in the file, named by path, instead of being pasted into the prompt.
 */
export const MAX_CHARS = 8_000

/** A session title is a label, not content; a long one is cut rather than pasted whole. */
export const MAX_TITLE_CHARS = 100

/** How many recent sessions to look at when finding the last one in this project. */
const LAST_SESSIONS = 5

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

// The title and date only, straight from the session store: no summary is written for the model.
const Last = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  updated: Schema.String,
})
type Last = typeof Last.Type

const Value = Schema.Struct({ files: Files, last: Schema.optional(Last) })
type Value = typeof Value.Type

const GUIDANCE = [
  "## Keeping memory up to date",
  "- Save durable things as you work, without being asked: facts about the user, their preferences and corrections, decisions and the reason behind them, what was done and what is still open.",
  "- Personal memory holds anything true across projects. Project memory holds what only matters here: what this project is for, decisions taken in it, what changed, and open threads.",
  "- Add to the file with the edit or write tool, one short line per fact, under the right heading. Keep existing lines instead of rewriting the file.",
  "- Keep each file under about 150 lines. When one grows past that, move detail into a sibling file (memory/<topic>.md next to personal memory, .opencode/memory/<topic>.md for the project) and leave a one-line pointer to it.",
  "- Never write secrets, keys, tokens or passwords. Do not repeat what the code or AGENTS.md already says.",
  "- When something in memory turns out to be wrong or stale, fix or delete it in the same session you find out.",
].join("\n")

const LAST_HINT =
  "That is the session's title and date from the session list, nothing more. Open that session or read the project memory before assuming what it did."

const notice = (file: File) =>
  `Only the first ${file.content.length} characters are shown. Read ${file.path} for the rest.`

// A cut at a line break reads better than one mid-sentence, but only a break in the upper half is worth taking: an
// early one would throw away most of the file to keep a heading.
const cut = (text: string) => {
  if (text.length <= MAX_CHARS) return { content: text, truncated: false }
  const lastNewline = text.lastIndexOf("\n", MAX_CHARS - 1)
  const cutoff = lastNewline >= Math.floor(MAX_CHARS / 2) ? lastNewline : MAX_CHARS
  return { content: text.slice(0, cutoff), truncated: true }
}

const block = (file: File) =>
  [`## ${file.label} — ${file.path}`, file.content, ...(file.truncated ? [notice(file)] : [])].join("\n")

const lastBlock = (last: Last) =>
  [`## Last session in this project`, `- ${last.title} — ${last.updated}`, LAST_HINT].join("\n")

const render = (value: Value) =>
  [
    "# Memory",
    "You keep a memory in plain markdown files so work survives across sessions. What follows was written in earlier sessions; rely on it unless the user, the code or a newer instruction says otherwise.",
    ...value.files.map(block),
    ...(value.last === undefined ? [] : [lastBlock(value.last)]),
    GUIDANCE,
  ].join("\n\n")

const changed = (previous: Value, current: Value) => {
  const changes = Instructions.diffByKey(
    previous.files,
    current.files,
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
    ...(previous.last?.id === current.last?.id
      ? []
      : [
          current.last === undefined
            ? "There is no other session in this project any more."
            : `The last session in this project is now:\n\n${lastBlock(current.last)}`,
        ]),
  ]
  return parts.length === 0 ? undefined : parts.join("\n\n")
}

/** The title and date of the newest session in this project other than the one loading memory. */
const lastSession = (store: SessionStore.Interface, directory: string, current: Session.ID) =>
  store
    .list({
      directory: AbsolutePath.make(directory),
      parentID: null,
      archived: false,
      order: "desc",
      limit: LAST_SESSIONS,
    })
    .pipe(
      Effect.orElseSucceed(() => [] as Session.Info[]),
      Effect.map((sessions) => sessions.find((session) => session.id !== current && session.title !== undefined)),
      Effect.map((session): Last | undefined => {
        if (session?.title === undefined) return undefined
        const title = session.title.trim()
        return {
          id: session.id,
          title: title.length > MAX_TITLE_CHARS ? `${title.slice(0, MAX_TITLE_CHARS)}…` : title,
          updated: new Date(DateTime.toEpochMillis(session.time.updated)).toISOString().slice(0, 10),
        }
      }),
    )

export interface Interface {
  /** Reads the memory files and the last-session pointer that apply to this Location. */
  readonly load: (input: { readonly sessionID: Session.ID }) => Effect.Effect<Instructions.List>
}

export class Service extends Context.Service<Service, Interface>()("@opencode/MemoryInstructions") {}

const layer = Layer.effect(
  Service,
  Effect.gen(function* () {
    const fs = yield* FSUtil.Service
    const global = yield* Global.Service
    const location = yield* Location.Service
    const store = yield* SessionStore.Service

    const read = (target: string, label: string) =>
      fs.readFileStringSafe(target).pipe(
        Effect.orElseSucceed(() => undefined),
        Effect.map((content) => {
          const text = content?.trim()
          if (text === undefined || text.length === 0) return undefined
          return { path: target, label, ...cut(text) }
        }),
      )

    return Service.of({
      load: Effect.fn("MemoryInstructions.load")(function* (input: Parameters<Interface["load"]>[0]) {
        const files = (yield* Effect.all(
          [
            read(personalPath(global.config), "Personal memory"),
            read(projectPath(location.project.directory), "Project memory"),
          ],
          { concurrency: "unbounded" },
        )).flatMap((file) => (file === undefined ? [] : [file]))
        const last = yield* lastSession(store, location.project.directory, input.sessionID)
        const value: Value = last === undefined ? { files } : { files, last }
        return Instructions.make<Value>({
          key: Instructions.Key.make("nitro/memory"),
          codec: Schema.toCodecJson(Value),
          read: Effect.succeed(files.length === 0 && last === undefined ? Instructions.removed : value),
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

export const node = makeLocationNode({
  service: Service,
  layer,
  deps: [FSUtil.node, Global.node, Location.node, SessionStore.node],
})
