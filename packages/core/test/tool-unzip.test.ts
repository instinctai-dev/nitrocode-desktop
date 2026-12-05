import fs from "fs/promises"
import path from "path"
import { describe, expect } from "bun:test"
import { Effect, Layer } from "effect"
import { deflateRawSync } from "node:zlib"
import { AppNodeBuilder } from "@opencode/core/effect/app-node-builder"
import { LayerNode } from "@opencode/util/effect/layer-node"
import { makeLocationNode } from "@opencode/util/effect/app-node"
import { Config } from "@opencode/core/config"
import { Environment } from "@opencode/core/environment/index"
import { FileAccess } from "@opencode/core/file-access"
import { FileMutation } from "@opencode/core/file-mutation"
import { Flag } from "@opencode/core/flag"
import { Location } from "@opencode/core/location"
import { Permission } from "@opencode/core/permission"
import { AbsolutePath } from "@opencode/core/schema"
import { Session } from "@opencode/core/session"
import { Tool } from "@opencode/core/tool"
import { UnzipTool } from "@opencode/core/tool/plugin/unzip"
import { location } from "./fixture/location"
import { withTempDir } from "./fixture/tmpdir"
import { testEffect } from "./lib/effect"
import { permissionLayer } from "./lib/permission"
import { codeModeListings, executeTool, registerToolPlugin, toolIdentity } from "./lib/tool"

const unzipToolNode = makeLocationNode({
  name: "test/unzip-tool-plugin",
  layer: Layer.effectDiscard(registerToolPlugin(UnzipTool.Plugin)),
  deps: [
    Tool.node,
    FileAccess.node,
    FileMutation.node,
    Environment.node,
    Location.node,
    Permission.node,
    Config.node,
    Flag.node,
  ],
})

const sessionID = Session.ID.make("ses_unzip_tool_test")

interface Source {
  readonly name: string
  readonly text: string
  readonly method?: 0 | 8
}

/** Builds a zip with stored or deflated entries so the tool is tested against real archive bytes. */
function build(sources: ReadonlyArray<Source>) {
  const encoder = new TextEncoder()
  const locals: number[] = []
  const centrals: number[] = []
  let offset = 0
  for (const source of sources) {
    const bytes = encoder.encode(source.text)
    const method = source.method ?? 8
    const payload = method === 8 ? new Uint8Array(deflateRawSync(bytes)) : bytes
    const name = encoder.encode(source.name)
    const local = new Uint8Array(30 + name.length + payload.length)
    const localView = new DataView(local.buffer)
    localView.setUint32(0, 0x04034b50, true)
    localView.setUint16(4, 20, true)
    localView.setUint16(6, 0x800, true)
    localView.setUint16(8, method, true)
    localView.setUint32(18, payload.length, true)
    localView.setUint32(22, bytes.length, true)
    localView.setUint16(26, name.length, true)
    local.set(name, 30)
    local.set(payload, 30 + name.length)
    const central = new Uint8Array(46 + name.length)
    const centralView = new DataView(central.buffer)
    centralView.setUint32(0, 0x02014b50, true)
    centralView.setUint16(4, 20, true)
    centralView.setUint16(6, 20, true)
    centralView.setUint16(8, 0x800, true)
    centralView.setUint16(10, method, true)
    centralView.setUint32(20, payload.length, true)
    centralView.setUint32(24, bytes.length, true)
    centralView.setUint16(28, name.length, true)
    centralView.setUint32(42, offset, true)
    central.set(name, 46)
    locals.push(...local)
    centrals.push(...central)
    offset += local.length
  }
  const end = new Uint8Array(22)
  const endView = new DataView(end.buffer)
  endView.setUint32(0, 0x06054b50, true)
  endView.setUint16(8, sources.length, true)
  endView.setUint16(10, sources.length, true)
  endView.setUint32(12, centrals.length, true)
  endView.setUint32(16, offset, true)
  return new Uint8Array([...locals, ...centrals, ...end])
}

const fixture = () => {
  const assertions: Permission.AssertInput[] = []
  const permission = permissionLayer({
    assert: (input) =>
      Effect.sync(() => {
        assertions.push(input)
      }),
  })
  return { assertions, permission }
}

const withTool = <A, E, R>(
  directory: string,
  permission: Layer.Layer<Permission.Service>,
  body: (registry: Tool.Interface) => Effect.Effect<A, E, R>,
) =>
  Effect.gen(function* () {
    const registry = yield* Tool.Service
    return yield* body(registry)
  }).pipe(
    Effect.provide(
      AppNodeBuilder.build(LayerNode.group([Tool.node, FileAccess.node, FileMutation.node, unzipToolNode]), [
        Location.node.replace(
          Layer.succeed(Location.Service, Location.Service.of(location({ directory: AbsolutePath.make(directory) }))),
        ),
        Permission.node.replace(permission),
        Config.node.replace(Config.testLayer()),
      ]),
    ),
  )

const call = (input: typeof UnzipTool.Input.Type, id = "call-unzip") => ({
  sessionID,
  ...toolIdentity,
  call: { type: "tool-call" as const, id, name: "unzip", input },
})

const it = testEffect(Layer.succeed(Flag.Overrides, undefined))

describe("UnzipTool", () => {
  it.live("registers as a tool with a string output", () =>
    withTempDir((tmp) => {
      const { permission } = fixture()
      return withTool(tmp.path, permission, (registry) =>
        Effect.gen(function* () {
          const snapshot = yield* registry.snapshot()
          const listed = snapshot.codeModeCatalog
            ? codeModeListings(snapshot.codeModeCatalog).map((item) => item.path)
            : []
          expect(listed.some((entry) => entry.endsWith("unzip"))).toBe(true)
        }),
      )
    }),
  )

  it.live("lists an archive without writing anything", () =>
    withTempDir((tmp) => {
      const { assertions, permission } = fixture()
      const archive = build([
        { name: "src/index.ts", text: "export const answer = 42\n" },
        { name: "README.md", text: "# hello\n", method: 0 },
      ])
      return Effect.promise(() => fs.writeFile(path.join(tmp.path, "proj.zip"), archive)).pipe(
        Effect.andThen(
          withTool(tmp.path, permission, (registry) =>
            Effect.gen(function* () {
              const settled = yield* executeTool(registry, call({ path: "proj.zip", list: true }))
              expect(settled.status).toBe("completed")
              if (settled.status !== "completed") return
              expect(settled.output).toContain("2 files in the archive")
              expect(settled.output).toContain("src/index.ts")
              expect(assertions.some((assertion) => assertion.action === "edit")).toBe(false)
            }),
          ),
        ),
      )
    }),
  )

  it.live("extracts a dropped archive next to itself", () =>
    withTempDir((tmp) => {
      const { assertions, permission } = fixture()
      const archive = build([
        { name: "src/index.ts", text: "export const answer = 42\n" },
        { name: "README.md", text: "# hello\n", method: 0 },
      ])
      return Effect.promise(() => fs.writeFile(path.join(tmp.path, "proj.zip"), archive)).pipe(
        Effect.andThen(
          withTool(tmp.path, permission, (registry) =>
            Effect.gen(function* () {
              const settled = yield* executeTool(registry, call({ path: "proj.zip" }))
              expect(settled.status).toBe("completed")
              if (settled.status !== "completed") return
              expect(settled.output).toContain("Extracted 2 files")
              expect(yield* Effect.promise(() => fs.readFile(path.join(tmp.path, "proj", "src/index.ts"), "utf8"))).toBe(
                "export const answer = 42\n",
              )
              expect(yield* Effect.promise(() => fs.readFile(path.join(tmp.path, "proj", "README.md"), "utf8"))).toBe(
                "# hello\n",
              )
              expect(assertions.map((assertion) => assertion.action)).toEqual(["read", "edit"])
              expect(assertions[1]).toMatchObject({ sessionID, action: "edit", resources: ["proj"], save: ["*"] })
            }),
          ),
        ),
      )
    }),
  )

  it.live("refuses entries that would escape the destination", () =>
    withTempDir((tmp) => {
      const { permission } = fixture()
      const archive = build([
        { name: "../escape.txt", text: "outside\n", method: 0 },
        { name: "inside.txt", text: "inside\n", method: 0 },
      ])
      return Effect.promise(() => fs.writeFile(path.join(tmp.path, "evil.zip"), archive)).pipe(
        Effect.andThen(
          withTool(tmp.path, permission, (registry) =>
            Effect.gen(function* () {
              const settled = yield* executeTool(registry, call({ path: "evil.zip" }))
              expect(settled.status).toBe("completed")
              if (settled.status !== "completed") return
              expect(settled.output).toContain("Extracted 1 files")
              expect(settled.output).toContain("Skipped 1 entries")
              expect(yield* Effect.promise(() => fs.readFile(path.join(tmp.path, "evil", "inside.txt"), "utf8"))).toBe(
                "inside\n",
              )
              const escaped = yield* Effect.promise(() =>
                fs.readFile(path.join(tmp.path, "escape.txt"), "utf8").then(
                  () => true,
                  () => false,
                ),
              )
              expect(escaped).toBe(false)
            }),
          ),
        ),
      )
    }),
  )
})
