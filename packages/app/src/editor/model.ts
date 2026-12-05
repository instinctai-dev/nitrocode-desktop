/** Pure helpers for the editor screen: preview addresses, file labels and the dev server ports worth probing. */

export const DEV_PORTS = [5173, 3000, 4173, 8080, 8000, 5000, 4200, 3001] as const

/**
 * Turns what a person typed in the preview address field into a URL the preview may load.
 * `5173` and `:5173` mean localhost, a bare host gets http, and anything that is not http(s) is refused.
 */
export function previewUrl(input: string): string | undefined {
  const text = input.trim()

  if (!text) return

  if (/^:?\d{2,5}$/.test(text)) return `http://localhost:${text.replace(":", "")}/`

  const full = /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `http://${text}`

  try {
    const url = new URL(full)

    if (url.protocol !== "http:" && url.protocol !== "https:") return

    return url.toString()
  } catch {
    return
  }
}

export function portUrl(port: number) {
  return `http://localhost:${port}/`
}

export type FileLabel = { name: string; dir: string; ext: string }

export function fileLabel(path: string): FileLabel {
  const parts = path.split("/").filter(Boolean)
  const name = parts.at(-1) ?? path
  const dot = name.lastIndexOf(".")

  return { name, dir: parts.slice(0, -1).join("/"), ext: dot > 0 ? name.slice(dot + 1).toLowerCase() : "" }
}

const KIND: Record<string, string> = {
  ts: "TS",
  tsx: "TSX",
  js: "JS",
  jsx: "JSX",
  mjs: "JS",
  json: "{}",
  html: "<>",
  css: "CSS",
  md: "MD",
  py: "PY",
  rs: "RS",
  go: "GO",
  sh: "SH",
  yml: "YML",
  yaml: "YML",
  svg: "SVG",
  png: "IMG",
  jpg: "IMG",
  jpeg: "IMG",
  gif: "IMG",
}

/** The two or three letter badge a file row shows in place of an icon. */
export function fileBadge(path: string) {
  return KIND[fileLabel(path).ext] ?? "TXT"
}

export type Tabs = { open: string[]; active: string | undefined }

export function openTab(tabs: Tabs, path: string): Tabs {
  if (tabs.open.includes(path)) return tabs.active === path ? tabs : { ...tabs, active: path }

  return { open: [...tabs.open, path], active: path }
}

/** Closing the active tab moves to its right neighbour, or the left one when it was last. */
export function closeTab(tabs: Tabs, path: string): Tabs {
  const index = tabs.open.indexOf(path)

  if (index === -1) return tabs

  const open = tabs.open.filter((item) => item !== path)

  if (tabs.active !== path) return { ...tabs, open }

  return { open, active: open[index] ?? open[index - 1] }
}

export function lineCount(text: string) {
  if (!text) return 0

  return text.split("\n").length - (text.endsWith("\n") ? 1 : 0)
}
