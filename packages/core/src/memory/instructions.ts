export * as MemoryInstructions from "./instructions.js"

import path from "path"
import { createPatch } from "diff"
import { Context, DateTime, Effect, Layer, Option, Schema } from "effect"
import { makeLocationNode } from "@opencode/util/effect/app-node"
import { FSUtil } from "@opencode/util/fs-util"
import { Global } from "@opencode/util/global"
import { Instructions } from "../instructions/index.js"
import { Location } from "../location.js"
import { AbsolutePath } from "../schema.js"
import { SessionStore } from "../session/store.js"
import { Database } from "../database/database.js"
import type { SessionMessage } from "../session/message.js"
import { SessionHistory } from "../session/history.js"
import { SessionRecentText } from "../session/recent-text.js"
import { buildRecord, MemoryStore, recordingEnabled, renderMemoryBlock, selectRelevant } from "./recall.js"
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

/** A past session, in the shape recall stores it. */
const Recall = Schema.Struct({
  id: Schema.String,
  ts: Schema.String,
  project: Schema.String,
  title: Schema.String,
  summary: Schema.String,
  tags: Schema.Array(Schema.String),
  files: Schema.Array(Schema.String),
  queries: Schema.Array(Schema.String),
})
const Recalls = Schema.Array(Recall)

/** How many past sessions one prompt may carry, and how many finished sessions are caught up per load. */
const RECALL_LIMIT = 3
const CATCH_UP = 2

const Value = Schema.Struct({ files: Files, last: Schema.optional(Last), recall: Schema.optional(Recalls) })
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
    ...(value.recall === undefined || value.recall.length === 0 ? [] : [renderMemoryBlock(value.recall)]),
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
    const memory = new MemoryStore(path.join(global.config, "memory"))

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

        // Memory is written when it is next read: a finished session that is not in the store yet is
        // recorded here, once, and recall then sees it. This needs no lifecycle hook and cannot
        // double-record a session, because the store dedupes by session id.
        // The database is looked up here, not when the layer is built: memory still works in a
        // context that has no session store (tests, the CLI), where recall simply finds nothing.
        const recall = yield* Effect.gen(function* () {
          if (!recordingEnabled()) return [] as ReadonlyArray<Recall.Type>
          const database = Option.getOrUndefined(yield* Effect.serviceOption(Database.Service))
          if (database === undefined) return [] as ReadonlyArray<Recall.Type>
          const db = database.db
          const known = new Set(memory.readAll().map((record) => record.id))
          const finished = yield* store
            .list({
              directory: AbsolutePath.make(location.project.directory),
              parentID: null,
              archived: false,
              order: "desc",
              limit: LAST_SESSIONS,
            })
            .pipe(Effect.orElseSucceed(() => [] as Session.Info[]))
          const pending = finished
            // No title filter: a non-interactive `nitro run` session may never get one, and the
            // record builder already falls back to the first ask. This was why nothing was ever recorded.
            .filter((session) => session.id !== input.sessionID && !known.has(session.id))
            .slice(0, CATCH_UP)
          for (const session of pending) {
            const messages = yield* SessionHistory.load(db, session.id, "latest").pipe(
              Effect.orElseSucceed(() => [] as SessionMessage.Info[]),
            )
            memory.append(
              buildRecord({
                sessionID: session.id,
                title: session.title,
                directory: location.project.directory,
                updated: DateTime.toEpochMillis(session.time.updated),
                messages: messages
                  .map((message) => ({ role: message.type, text: SessionRecentText.messageToText(message) }))
                  .filter((message) => message.text.length > 0),
              }),
            )
          }
          const asked = yield* SessionHistory.firstUserMessage(db, input.sessionID).pipe(
            Effect.orElseSucceed(() => undefined),
          )
          const pool = memory.readAll()
          const query = (asked?.text ?? "").trim()
          // Some trees load memory before the session's first user message is in the database, so there is no
          // query to match against. Recall nothing only when this project has nothing to offer: carry the newest
          // records from this project instead, so a session still starts with what earlier ones learned.
          if (query.length === 0) {
            const project = path.basename(location.project.directory)
            return pool
              .filter((record) => record.id !== input.sessionID && record.project === project)
              .slice(0, RECALL_LIMIT)
              .map((record): Recall.Type => record)
          }
          return selectRelevant(pool, query, { limit: RECALL_LIMIT }).map(
            (entry): Recall.Type => entry.record,
          )
        // catchAllCause, not orElseSucceed: a missing database is a defect, not a typed failure, and
        // memory must never be able to break a session that has no session store.
        }).pipe(Effect.catchCause(() => Effect.succeed([] as ReadonlyArray<Recall.Type>)))
        const value: Value = {
          files,
          ...(last === undefined ? {} : { last }),
          ...(recall.length === 0 ? {} : { recall: [...recall] }),
        }
        return Instructions.make<Value>({
          key: Instructions.Key.make("nitro/memory"),
          codec: Schema.toCodecJson(Value),
          read: Effect.succeed(files.length === 0 && last === undefined && recall.length === 0 ? Instructions.removed : value),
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
