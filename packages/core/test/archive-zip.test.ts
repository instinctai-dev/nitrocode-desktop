import { describe, expect, test } from "bun:test"
import { deflateRawSync } from "node:zlib"
import { Zip } from "../src/archive/zip.js"

interface Source {
  readonly name: string
  readonly text: string
  readonly method?: 0 | 8
}

/** Builds a zip with stored or deflated entries, so the reader is tested against real archive bytes. */
function build(sources: ReadonlyArray<Source>) {
  const encoder = new TextEncoder()
  const locals: Uint8Array[] = []
  const centrals: Uint8Array[] = []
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
    locals.push(local)
    centrals.push(central)
    offset += local.length
  }
  const directory = centrals.reduce((sum, central) => sum + central.length, 0)
  const end = new Uint8Array(22)
  const endView = new DataView(end.buffer)
  endView.setUint32(0, 0x06054b50, true)
  endView.setUint16(8, sources.length, true)
  endView.setUint16(10, sources.length, true)
  endView.setUint32(12, directory, true)
  endView.setUint32(16, offset, true)
  return new Uint8Array([...locals.flatMap((local) => [...local]), ...centrals.flatMap((c) => [...c]), ...end])
}

const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes)

describe("zip", () => {
  test("lists stored and deflated entries", () => {
    const archive = Zip.open(
      build([
        { name: "src/index.ts", text: "export const answer = 42\n" },
        { name: "README.md", text: "# hello\n", method: 0 },
        { name: "assets/", text: "", method: 0 },
      ]),
    )
    expect(archive.entries.map((entry) => entry.path)).toEqual(["src/index.ts", "README.md", "assets/"])
    expect(archive.entries[2]?.directory).toBe(true)
    expect(archive.entries[0]?.size).toBe(25)
  })

  test("reads entry bytes back for both methods", () => {
    const archive = Zip.open(
      build([
        { name: "deflated.txt", text: "a".repeat(4096) },
        { name: "stored.txt", text: "stored bytes", method: 0 },
      ]),
    )
    const [deflated, stored] = archive.entries
    expect(text(Zip.data(archive, deflated!))).toBe("a".repeat(4096))
    expect(text(Zip.data(archive, stored!))).toBe("stored bytes")
    expect(deflated!.compressedSize).toBeLessThan(deflated!.size)
  })

  test("refuses a file that is not a zip", () => {
    expect(() => Zip.open(new TextEncoder().encode("not an archive at all"))).toThrow(Zip.ZipError)
    expect(() => Zip.open(new Uint8Array(4))).toThrow(/too small/)
  })

  test("refuses a truncated archive", () => {
    const bytes = build([{ name: "a.txt", text: "hello" }])
    expect(() => Zip.open(bytes.subarray(0, bytes.length - 30))).toThrow(Zip.ZipError)
  })

  test("refuses an unsupported compression method", () => {
    const archive = Zip.open(build([{ name: "a.txt", text: "hello", method: 0 }]))
    expect(() => Zip.data(archive, { ...archive.entries[0]!, method: 12 })).toThrow(/compression method 12/)
  })

  test("keeps entry paths inside the destination", () => {
    expect(Zip.safeRelativePath("src/index.ts")).toBe("src/index.ts")
    expect(Zip.safeRelativePath("./src//index.ts")).toBe("src/index.ts")
    expect(Zip.safeRelativePath("src\\windows\\path.ts")).toBe("src/windows/path.ts")
    expect(Zip.safeRelativePath("../escape.txt")).toBeUndefined()
    expect(Zip.safeRelativePath("src/../../escape.txt")).toBeUndefined()
    expect(Zip.safeRelativePath("/etc/passwd")).toBeUndefined()
    expect(Zip.safeRelativePath("C:/Windows/system32/x.dll")).toBeUndefined()
    expect(Zip.safeRelativePath("./")).toBeUndefined()
  })
})
