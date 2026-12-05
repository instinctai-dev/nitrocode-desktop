import { describe, expect } from "bun:test"
import fs from "node:fs/promises"
import path from "node:path"
import { DateTime, Effect, Layer } from "effect"
import { AppNodeBuilder } from "@opencode/core/effect/app-node-builder"
import { Instructions } from "@opencode/core/instructions/index"
import { Location } from "@opencode/core/location"
import { MemoryInstructions } from "@opencode/core/memory/instructions"
import { AbsolutePath } from "@opencode/core/schema"
import { SessionStore } from "@opencode/core/session/store"
import { Money } from "@opencode/schema/money"
import { Project } from "@opencode/schema/project"
import { Session } from "@opencode/core/session"
import { Global } from "@opencode/util/global"
import { location } from "./fixture/location"
import { withTempDir } from "./fixture/tmpdir"
import { it } from "./lib/effect"
import { readInitial, readUpdate } from "./lib/instructions"

const write = (file: string, content: string) =>
  Effect.promise(async () => {
    await fs.mkdir(path.dirname(file), { recursive: true })
    await fs.writeFile(file, content)
  })

const memory = (root: string) => path.join(root, "config", "memory", "MEMORY.md")

/** The character count the memory notice reports as shown, so a test can assert the cut position. */
const shownChars = (text: string) => {
  const match = text.match(/Only the first (\d+) characters are shown/)
  expect(match).not.toBeNull()
  return Number(match?.[1])
}

const current = Session.ID.make("ses_current")

const session = (id: string, title: string, updated: number) =>
  Session.Info.make({
    id: Session.ID.make(id),
    projectID: Project.ID.global,
    title,
    cost: Money.USD.zero,
    tokens: { input: 0, output: 0, reasoning: 0, cache: { read: 0, write: 0 } },
    time: { created: DateTime.makeUnsafe(updated), updated: DateTime.makeUnsafe(updated) },
    location: Location.Ref.make({ directory: AbsolutePath.make("/project") }),
  })

const layer = (root: string, projectDirectory: string, sessions: ReadonlyArray<Session.Info> = []) =>
  AppNodeBuilder.build(MemoryInstructions.node, [
    Global.node.replace(Layer.succeed(Global.Service, Global.make({ config: path.join(root, "config") }))),
    Location.node.replace(
      Layer.succeed(
        Location.Service,
        Location.Service.of(location({ directory: AbsolutePath.make(projectDirectory) })),
      ),
    ),
    SessionStore.node.replace(
      Layer.mock(SessionStore.Service, { list: () => Effect.succeed(sessions as Session.Info[]) }),
    ),
  ])

const load = Effect.gen(function* () {
  const instructions = yield* MemoryInstructions.Service
  return yield* instructions.load({ sessionID: current })
})

describe("MemoryInstructions", () => {
  it.effect("adds nothing to a session while no memory file exists", () =>
    withTempDir((tmp) =>
      Effect.gen(function* () {
        const instructions = yield* load
        expect(yield* Instructions.read(instructions)).toEqual([
          { key: Instructions.Key.make("nitro/memory"), value: Instructions.removed },
        ])
        expect(yield* readInitial(instructions)).toEqual({ values: {}, text: "" })
      }).pipe(Effect.provide(layer(tmp.path, path.join(tmp.path, "project")))),
    ),
  )

  it.effect("puts personal memory in front of a new session with the path to edit", () =>
    withTempDir((tmp) =>
      Effect.gen(function* () {
        const file = memory(tmp.path)
        yield* write(file, "# Facts\n\n- Mo prefers Egyptian Arabic replies.\n")
        const initialized = yield* load.pipe(Effect.flatMap(readInitial))
        expect(initialized.text).toContain("Mo prefers Egyptian Arabic replies.")
        expect(initialized.text).toContain(file)
        expect(initialized.text).toContain("## Personal memory")
        expect(initialized.text).toContain("## Keeping memory up to date")
      }).pipe(Effect.provide(layer(tmp.path, path.join(tmp.path, "project")))),
    ),
  )

  it.effect("loads a project's own memory file", () =>
    withTempDir((tmp) =>
      Effect.gen(function* () {
        const project = path.join(tmp.path, "project-a")
        yield* write(path.join(project, ".opencode", "MEMORY.md"), "# Project\n\n- Builds with bun.\n")
        const initialized = yield* load.pipe(Effect.flatMap(readInitial))
        expect(initialized.text).toContain("Builds with bun.")
        expect(initialized.text).toContain("## Project memory")
      }).pipe(Effect.provide(layer(tmp.path, path.join(tmp.path, "project-a")))),
    ),
  )

  it.effect("leaves another project's memory out", () =>
    withTempDir((tmp) =>
      Effect.gen(function* () {
        yield* write(path.join(tmp.path, "project-a", ".opencode", "MEMORY.md"), "# Project\n\n- Builds with bun.\n")
        const initialized = yield* load.pipe(Effect.flatMap(readInitial))
        expect(initialized.text).not.toContain("Builds with bun.")
        expect(yield* readInitial(yield* load)).toEqual({ values: {}, text: "" })
      }).pipe(Effect.provide(layer(tmp.path, path.join(tmp.path, "project-b")))),
    ),
  )

  it.effect("cuts a memory file at the cap and points at the path for the rest", () =>
    withTempDir((tmp) =>
      Effect.gen(function* () {
        const file = memory(tmp.path)
        yield* write(file, `# Facts\n\n- ${"x".repeat(20_000)}\n`)
        const initialized = yield* load.pipe(Effect.flatMap(readInitial))
        expect(initialized.text.length).toBeLessThan(10_000)
        expect(initialized.text).toContain(`Only the first ${MemoryInstructions.MAX_CHARS} characters are shown`)
        expect(initialized.text).toContain(file)
      }).pipe(Effect.provide(layer(tmp.path, path.join(tmp.path, "project")))),
    ),
  )

  it.effect("cuts a memory file at the last newline before MAX_CHARS", () =>
    withTempDir((tmp) =>
      Effect.gen(function* () {
        const file = memory(tmp.path)
        // A newline at 7491, inside the upper half of the 8000 character limit, and text that runs past the limit.
        const prefix = "# Facts\n\n- "
        const beforeNewline = "x".repeat(7480)
        const content = `${prefix}${beforeNewline}\n${"y".repeat(1000)}\n`
        yield* write(file, content)
        const initialized = yield* load.pipe(Effect.flatMap(readInitial))
        expect(shownChars(initialized.text)).toBe(prefix.length + beforeNewline.length)
        expect(initialized.text).not.toContain("yyyy")
      }).pipe(Effect.provide(layer(tmp.path, path.join(tmp.path, "project")))),
    ),
  )

  it.effect("falls back to MAX_CHARS when there is no newline before the limit", () =>
    withTempDir((tmp) =>
      Effect.gen(function* () {
        const file = memory(tmp.path)
        yield* write(file, `# Facts\n\n- ${"x".repeat(20_000)}`)
        const initialized = yield* load.pipe(Effect.flatMap(readInitial))
        expect(shownChars(initialized.text)).toBe(MemoryInstructions.MAX_CHARS)
      }).pipe(Effect.provide(layer(tmp.path, path.join(tmp.path, "project")))),
    ),
  )

  it.effect("reports a memory file that changed after the session started", () =>
    withTempDir((tmp) =>
      Effect.gen(function* () {
        const file = memory(tmp.path)
        yield* write(file, "# Facts\n\n- Speaks Arabic.\n")
        const initialized = yield* load.pipe(Effect.flatMap(readInitial))
        yield* write(file, "# Facts\n\n- Speaks Arabic.\n- Ships on GitHub Releases.\n")
        const updated = yield* readUpdate(yield* load, initialized)
        expect(updated.changed).toBe(true)
        expect(updated.text).toContain("Ships on GitHub Releases.")
        expect(updated.text).toContain(file)
      }).pipe(Effect.provide(layer(tmp.path, path.join(tmp.path, "project")))),
    ),
  )

  it.effect("drops memory that was deleted mid-session", () =>
    withTempDir((tmp) =>
      Effect.gen(function* () {
        const file = memory(tmp.path)
        yield* write(file, "# Facts\n\n- Speaks Arabic.\n")
        const initialized = yield* load.pipe(Effect.flatMap(readInitial))
        yield* Effect.promise(() => fs.rm(file))
        const updated = yield* readUpdate(yield* load, initialized)
        expect(updated.changed).toBe(true)
        expect(updated.text).toContain("no longer available")
      }).pipe(Effect.provide(layer(tmp.path, path.join(tmp.path, "project")))),
    ),
  )

  it.effect("names the last session in this project, with its date and nothing invented", () =>
    withTempDir((tmp) =>
      Effect.gen(function* () {
        const initialized = yield* load.pipe(Effect.flatMap(readInitial))
        expect(initialized.text).toContain("## Last session in this project")
        expect(initialized.text).toContain("- Fix the composer send button — 2026-12-03")
        expect(initialized.text).toContain("nothing more")
        expect(initialized.text).not.toContain("ses_previous")
      }).pipe(
        Effect.provide(
          layer(tmp.path, path.join(tmp.path, "project"), [
            session("ses_current", "Talking about memory", Date.UTC(2026, 11, 5)),
            session("ses_previous", "Fix the composer send button", Date.UTC(2026, 11, 3)),
          ]),
        ),
      ),
    ),
  )

  it.effect("skips the session that is loading the memory", () =>
    withTempDir((tmp) =>
      Effect.gen(function* () {
        expect(yield* readInitial(yield* load)).toEqual({ values: {}, text: "" })
      }).pipe(
        Effect.provide(
          layer(tmp.path, path.join(tmp.path, "project"), [
            session("ses_current", "Talking about memory", Date.UTC(2026, 11, 5)),
          ]),
        ),
      ),
    ),
  )

  it.effect("cuts a long session title instead of pasting it whole", () =>
    withTempDir((tmp) =>
      Effect.gen(function* () {
        const initialized = yield* load.pipe(Effect.flatMap(readInitial))
        expect(initialized.text).toContain("…")
        expect(initialized.text).not.toContain("z".repeat(MemoryInstructions.MAX_TITLE_CHARS + 1))
      }).pipe(
        Effect.provide(
          layer(tmp.path, path.join(tmp.path, "project"), [
            session("ses_previous", `${"z".repeat(400)}`, Date.UTC(2026, 11, 3)),
          ]),
        ),
      ),
    ),
  )
})
