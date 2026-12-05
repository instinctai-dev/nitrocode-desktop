export * as SessionTitleClean from "./session-title.js"

import { TextBoundary } from "./text-boundary.js"

/**
 * Turns a model's reply into a usable session title.
 *
 * Models answer with more than a title: a label ("Title: ..."), quotes, markdown, or a trailing period, and often
 * name nothing at all ("New chat"). The first non-empty line is taken and the wrapping is removed, so the title a
 * person sees in their session list is the words themselves.
 */

const labels =
  /^(?:title|session title|conversation title|chat title|name|عنوان|العنوان|اسم المحادثة|اسم الجلسة)\s*[:：\-–—]\s*/i
const quotes = /^["'`«»“”‘’\s]+|["'`«»“”‘’\s]+$/g
const leading = /^[#>*_\-•\s]+/
const trailing = /[\s.*_:：\-–—]+$/
const whitespace = /\s+/g

/** Titles that name nothing about the conversation, so the fallback title is better than keeping them. */
const empty = new Set([
  "untitled",
  "new chat",
  "new session",
  "new conversation",
  "chat",
  "conversation",
  "session",
  "بدون عنوان",
  "محادثة جديدة",
  "جلسة جديدة",
  "محادثة",
])

/** The cleaned title, or `undefined` when the reply holds no usable title. */
export function clean(raw: string, maxLength: number): string | undefined {
  const line = raw
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.length > 0)
  if (line === undefined) return undefined
  const stripped = line
    .replace(labels, "")
    .replace(leading, "")
    .replace(quotes, "")
    .replace(trailing, "")
    .replace(whitespace, " ")
    .trim()
  if (stripped.length === 0) return undefined
  if (empty.has(stripped.toLowerCase())) return undefined
  if (!/[\p{L}\p{N}]/u.test(stripped)) return undefined
  if (stripped.length <= maxLength) return stripped
  // Head-safe so a title never ends in half of an emoji or other surrogate pair.
  return `${TextBoundary.head(stripped, maxLength - 3)}...`
}
