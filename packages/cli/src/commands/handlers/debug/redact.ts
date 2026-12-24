// Redact only the debug output; the resolved configuration must remain usable by providers.
const secretName = /(?:api.?key|secret|password|token$|authorization$|cookie$|credential|private.?key)/i

// Value-shaped secrets, not only secret-named fields: a key pasted into a free-text config value
// must not reach a debug report either. The list is deliberately short; the full one lives in
// packages/core/src/memory/redact.ts, which this package cannot import without rebuilding the
// lockfile, so unify them the next time that happens.
const secretValue = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bgithub_pat_[A-Za-z0-9_]{20,}/,
  /\bgh[pousr]_[A-Za-z0-9]{20,}/,
  /\b(?:sk|rk|pk)-(?:ant-|or-|proj-)?[A-Za-z0-9_-]{16,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bAIza[0-9A-Za-z_-]{30,}/,
  /\bxox[baprs]-[A-Za-z0-9-]{10,}/,
  /\bey[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/,
]

const looksSecret = (value: string) => secretValue.some((pattern) => pattern.test(value))


export function redactConfig(value: unknown, headers = false): unknown {
  if (Array.isArray(value)) return value.map((item) => redactConfig(item, headers))
  if (value === null || typeof value !== "object") return value

  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => {
      if (typeof item === "string" && (headers || secretName.test(key) || looksSecret(item)))
        return [key, "***"]
      if (typeof item === "string" && /^https?:\/\//i.test(item)) {
        if (!URL.canParse(item)) return [key, "***"]
        const url = new URL(item)
        if (url.username || url.password || [...url.searchParams.keys()].some((name) => secretName.test(name)))
          return [key, "***"]
      }
      return [key, redactConfig(item, headers || key.toLowerCase() === "headers")]
    }),
  )
}
