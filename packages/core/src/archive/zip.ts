/**
 * A small ZIP reader for archives a person drops into a session.
 *
 * It reads the central directory and inflates entries on demand with `node:zlib`, so Nitro needs no third-party
 * archive dependency and nothing is ever fetched from the network. Encrypted entries and ZIP64 archives are refused
 * with a message that says what to do instead, rather than being silently skipped.
 */

export * as Zip from "./zip.js"

import { inflateRawSync } from "node:zlib"

const EOCD = 0x06054b50
const ZIP64_LOCATOR = 0x07064b50
const CENTRAL = 0x02014b50
const LOCAL = 0x04034b50

const EOCD_SIZE = 22
const MAX_COMMENT = 0xffff

export const MAX_ENTRIES = 20_000
export const MAX_ENTRY_BYTES = 100 * 1024 * 1024
export const MAX_TOTAL_BYTES = 500 * 1024 * 1024

/** A readable failure from a malformed or unsupported archive. */
export class ZipError extends Error {
  readonly _tag = "Zip.ZipError"
}

export interface Entry {
  /** The path stored in the archive, as written by the tool that made it. */
  readonly path: string
  readonly directory: boolean
  readonly method: number
  readonly encrypted: boolean
  readonly size: number
  readonly compressedSize: number
  readonly localOffset: number
}

export interface Archive {
  readonly bytes: Uint8Array
  readonly entries: ReadonlyArray<Entry>
}

const u16 = (bytes: Uint8Array, offset: number) => bytes[offset]! | (bytes[offset + 1]! << 8)

const u32 = (bytes: Uint8Array, offset: number) =>
  (bytes[offset]! | (bytes[offset + 1]! << 8) | (bytes[offset + 2]! << 16) | (bytes[offset + 3]! << 24)) >>> 0

const decoder = new TextDecoder("utf-8", { fatal: false })

function end(bytes: Uint8Array) {
  const floor = Math.max(0, bytes.length - EOCD_SIZE - MAX_COMMENT)
  for (let offset = bytes.length - EOCD_SIZE; offset >= floor; offset--) {
    if (u32(bytes, offset) !== EOCD) continue
    if (offset + EOCD_SIZE + u16(bytes, offset + 20) <= bytes.length) return offset
  }
  throw new ZipError("Not a zip archive: the end of the central directory record was not found")
}

/** Opens an archive and reads its central directory. No entry is inflated until it is asked for. */
export function open(bytes: Uint8Array): Archive {
  if (bytes.length < EOCD_SIZE) throw new ZipError("Not a zip archive: the file is too small")
  const directory = end(bytes)
  const count = u16(bytes, directory + 10)
  const size = u32(bytes, directory + 12)
  const offset = u32(bytes, directory + 16)
  if (count === 0xffff || size === 0xffffffff || offset === 0xffffffff) {
    const locator = directory - 20
    if (locator >= 0 && u32(bytes, locator) === ZIP64_LOCATOR)
      throw new ZipError(
        "This is a ZIP64 archive, which is not supported. Recreate it with fewer than 65,535 files and under 4 GB.",
      )
  }
  if (count > MAX_ENTRIES) throw new ZipError(`The archive has ${count} entries; at most ${MAX_ENTRIES} are supported`)
  if (offset + size > bytes.length)
    throw new ZipError("The archive is truncated: its central directory runs past the end of the file")
  const entries: Entry[] = []
  let total = 0
  let cursor = offset
  for (let index = 0; index < count; index++) {
    if (cursor + 46 > bytes.length) throw new ZipError("The archive is truncated: the central directory ends early")
    if (u32(bytes, cursor) !== CENTRAL) throw new ZipError("The archive is malformed: a central directory entry is missing")
    const flags = u16(bytes, cursor + 8)
    const method = u16(bytes, cursor + 10)
    const compressedSize = u32(bytes, cursor + 20)
    const uncompressedSize = u32(bytes, cursor + 24)
    const nameLength = u16(bytes, cursor + 28)
    const extraLength = u16(bytes, cursor + 30)
    const commentLength = u16(bytes, cursor + 32)
    const localOffset = u32(bytes, cursor + 42)
    const name = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLength))
    if (uncompressedSize > MAX_ENTRY_BYTES)
      throw new ZipError(`"${name}" is ${uncompressedSize} bytes; a single file is limited to ${MAX_ENTRY_BYTES}`)
    total += uncompressedSize
    if (total > MAX_TOTAL_BYTES)
      throw new ZipError(`The archive expands to more than ${MAX_TOTAL_BYTES} bytes, which is more than Nitro will unpack`)
    entries.push({
      path: name,
      directory: name.endsWith("/") || name.endsWith("\\"),
      method,
      encrypted: (flags & 0x1) !== 0,
      size: uncompressedSize,
      compressedSize,
      localOffset,
    })
    cursor += 46 + nameLength + extraLength + commentLength
  }
  return { bytes, entries }
}

/** The bytes of one entry, inflated when the archive stores it deflated. */
export function data(archive: Archive, entry: Entry): Uint8Array {
  if (entry.encrypted) throw new ZipError(`"${entry.path}" is password protected, which Nitro cannot open`)
  const local = entry.localOffset
  if (local + 30 > archive.bytes.length || u32(archive.bytes, local) !== LOCAL)
    throw new ZipError(`The archive is malformed: "${entry.path}" has no local header`)
  const start = local + 30 + u16(archive.bytes, local + 26) + u16(archive.bytes, local + 28)
  const end = start + entry.compressedSize
  if (end > archive.bytes.length) throw new ZipError(`The archive is truncated inside "${entry.path}"`)
  const raw = archive.bytes.subarray(start, end)
  if (entry.method === 0) return raw
  if (entry.method === 8) {
    const inflated = inflateRawSync(raw, { maxOutputLength: Math.max(entry.size, 1) })
    if (inflated.length !== entry.size)
      throw new ZipError(
        `The archive is malformed: "${entry.path}" inflates to ${inflated.length} bytes, not ${entry.size}`,
      )
    return new Uint8Array(inflated)
  }
  throw new ZipError(`"${entry.path}" uses compression method ${entry.method}, which Nitro does not support`)
}

/**
 * The entry path as a relative path that stays inside the destination, or `undefined` when it would escape it.
 * Absolute paths, drive letters, and any `..` segment are refused, which is what stops a hostile archive from
 * writing outside the directory the person approved.
 */
export function safeRelativePath(path: string): string | undefined {
  const normalized = path.replaceAll("\\", "/")
  if (normalized.startsWith("/") || /^[A-Za-z]:/.test(normalized)) return undefined
  const parts: string[] = []
  for (const part of normalized.split("/")) {
    if (part === "" || part === ".") continue
    if (part === "..") return undefined
    parts.push(part)
  }
  return parts.length === 0 ? undefined : parts.join("/")
}
