/**
 * Model-facing archive leaf. A person drops a zip into a session, and the agent can see what is inside it and unpack
 * it into the project without any third-party dependency or network access.
 */
export * as UnzipTool from "./unzip.js"

import type { Context } from "@opencode/plugin/effect/plugin"
import { ToolFailure } from "@opencode/ai/effect"
import { Effect, Schema } from "effect"
import path from "path"
import { Zip } from "../../archive/zip.js"
import { FileAccess } from "../../file-access.js"
import { FileMutation } from "../../file-mutation.js"
import { Permission } from "../../permission.js"
import { AbsolutePath } from "../../schema.js"

export const name = "unzip"

export const Input = Schema.Struct({
  path: Schema.String.annotate({ description: "Path to the .zip archive to read" }),
  list: Schema.optionalKey(Schema.Boolean).annotate({
    description: "List the archive contents without extracting anything",
  }),
  destination: Schema.optionalKey(Schema.String).annotate({
    description:
      "Directory to extract into. Defaults to a directory next to the archive, named after it without the .zip suffix",
  }),
})
export const Output = Schema.String
export type Output = typeof Output.Type

const LIST_LIMIT = 300

/** The message a failure already carries, when it has one a person can read. */
const reason = (error: unknown, fallback: string) => {
  if (typeof error === "object" && error !== null && "message" in error) {
    const message = (error as { message?: unknown }).message
    if (typeof message === "string" && message.length > 0) return message
  }
  return fallback
}

const size = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${Math.round(bytes / 1024 / 1024)} MB`

const listing = (archive: Zip.Archive) => {
  const files = archive.entries.filter((entry) => !entry.directory)
  const shown = files.slice(0, LIST_LIMIT).map((entry) => `${entry.path} (${size(entry.size)})`)
  const more = files.length > LIST_LIMIT ? `\n... and ${files.length - LIST_LIMIT} more files` : ""
  return `${files.length} files in the archive:\n\n${shown.join("\n")}${more}`
}

export const Plugin = {
  id: "opencode.tool.unzip",
  effect: Effect.fn("UnzipTool.Plugin")(function* (ctx: Context) {
    const access = yield* FileAccess.Service
    const fileMutation = yield* FileMutation.Service
    const permission = yield* Permission.Service

    yield* ctx.tool
      .transform((editor) =>
        editor.add({
          name,
          options: {
            codemode: {
              pinned: true,
              description:
                "Read or extract a .zip archive on the local filesystem: list its entries, or unpack them into a directory inside the project.",
            },
            permission: "edit",
          },
          description:
            "Reads a .zip archive. With list set, returns its entries and sizes. Otherwise extracts every file into destination, creating directories as needed, and returns what was written. Paths that would escape the destination are skipped. Encrypted entries and ZIP64 archives are refused with the reason.",
          input: Input,
          output: Output,
          execute: (input, context) =>
            Effect.gen(function* () {
              const archive = yield* access.authorizeRead(input.path, context)
              const file = yield* archive.environment.files.read(archive.absolute).pipe(
                Effect.mapError(
                  (error) =>
                    new ToolFailure({
                      message:
                        error._tag === "Environment.NotFound"
                          ? `No archive at ${input.path}`
                          : `Unable to read ${input.path}`,
                      error,
                    }),
                ),
              )
              const opened = yield* Effect.try({
                try: () => Zip.open(file.bytes),
                catch: (error) =>
                  new ToolFailure({
                    message: error instanceof Error ? error.message : `Unable to read ${input.path} as a zip archive`,
                    error,
                  }),
              })
              if (input.list === true) return { output: listing(opened) }

              const parent = FileAccess.parent(archive)
              const stem = path.basename(archive.absolute).replace(/\.zip$/i, "")
              const destination = input.destination ?? path.join(parent.absolute, stem)
              const directory = yield* access
                .resolve({ path: destination, kind: "directory", base: parent })
                .pipe(
                  Effect.mapError(
                    (error) => new ToolFailure({ message: `Unable to use ${destination} as a directory`, error }),
                  ),
                )
              yield* access.authorizeExternal([directory], context)
              yield* permission.assert({
                action: "edit",
                resources: [directory.resource],
                save: [FileAccess.always(directory)],
                ...Permission.invocation(context),
              })

              const written: string[] = []
              const skipped: string[] = []
              for (const entry of opened.entries) {
                if (entry.directory) continue
                const relative = Zip.safeRelativePath(entry.path)
                if (relative === undefined) {
                  skipped.push(entry.path)
                  continue
                }
                const content = yield* Effect.try({
                  try: () => Zip.data(opened, entry),
                  catch: (error) =>
                    new ToolFailure({
                      message: error instanceof Error ? error.message : `Unable to extract ${entry.path}`,
                      error,
                    }),
                })
                const segments = relative.split("/")
                yield* fileMutation.write({
                  target: {
                    absolute: AbsolutePath.make(directory.environment.path.join(directory.absolute, ...segments)),
                    resource: directory.environment.path.join(directory.resource, ...segments),
                    environment: directory.environment,
                  },
                  content,
                })
                written.push(relative)
              }

              const head = written.slice(0, 50).map((entry) => `- ${entry}`)
              const tail =
                written.length > head.length ? `\n... and ${written.length - head.length} more files` : ""
              const refused =
                skipped.length === 0
                  ? ""
                  : `\n\nSkipped ${skipped.length} entries whose paths would leave the destination: ${skipped
                      .slice(0, 10)
                      .join(", ")}`
              return {
                output: `Extracted ${written.length} files into ${directory.resource}:\n${head.join("\n")}${tail}${refused}`,
              }
            }).pipe(
              // Everything the model can act on arrives as a tool failure; a declined approval keeps its own message.
              Effect.mapError((error) => {
                if (error instanceof ToolFailure) return error
                return new ToolFailure({ message: reason(error, `Unable to read ${input.path}`), error })
              }),
            ),
        }),
      )
      .pipe(Effect.orDie)
  }),
}
