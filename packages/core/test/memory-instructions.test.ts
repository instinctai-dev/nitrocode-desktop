import { describe, expect } from "bun:test"
import fs from "node:fs/promises"
import path from "node:path"
import { Effect, Layer } from "effect"
import { AppNodeBuilder } from "@opencode/core/effect/app-node-builder"
import { Instructions } from "@opencode/core/instructions/index"
import { Location } from "@opencode/core/location"
import { MemoryInstructions } from "@opencode/core/memory/instructions"
import { AbsolutePath } from "@opencode/core/schema"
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

const layer = (root: string, projectDirectory: string) =>
  AppNodeBuilder.build(MemoryInstructions.node, [
    Global.node.replace(Layer.succeed(Global.Service, Global.make({ config: path.join(root, "config") }))),
    Location.node.replace(
      Layer.succeed(
        Location.Service,
        Location.Service.of(location({ directory: AbsolutePath.make(projectDirectory) })),
      ),
    ),
  ])

const load = Effect.gen(function* () {
  const instructions = yield* MemoryInstructions.Service
  return yield* instructions.load()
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
})
