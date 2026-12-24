// Secrets never reach the memory index. Everything written to disk goes through here first.
const PATTERNS: Array<[RegExp, string]> = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, "[redacted:private-key]"],
  [/\bgithub_pat_[A-Za-z0-9_]{20,}/g, "[redacted:github-token]"],
  [/\bgh[pousr]_[A-Za-z0-9]{20,}/g, "[redacted:github-token]"],
  [/\b(?:sk|rk|pk)-(?:ant-|or-|proj-)?[A-Za-z0-9_-]{16,}/g, "[redacted:api-key]"],
  [/\bAKIA[0-9A-Z]{16}\b/g, "[redacted:aws-key]"],
  [/\bAIza[0-9A-Za-z_-]{30,}/g, "[redacted:google-key]"],
  [/\bxox[baprs]-[A-Za-z0-9-]{10,}/g, "[redacted:slack-token]"],
  [/\bey[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g, "[redacted:jwt]"],
  [/(Bearer\s+)[A-Za-z0-9._-]{12,}/gi, "$1[redacted:token]"],
  [/([a-z][a-z0-9+.-]*:\/\/)[^\s/:@]+:[^\s/@]+@/gi, "$1[redacted]@"],
]

const ASSIGN =
  /((?:password|passwd|pwd|secret|token|api[_-]?key|authorization|client[_-]?secret)\s*[:=]\s*)("[^"\n]*"|'[^'\n]*'|[^\s,;"'\n]{6,})/gi

export function redactSecrets(text: string): string {
  if (!text) return ""
  let out = text
  for (const [re, label] of PATTERNS) out = out.replace(re, label)
  out = out.replace(ASSIGN, (_m, prefix: string) => prefix + "[redacted]")
  return out
}

export function hasSecret(text: string): boolean {
  return redactSecrets(text) !== text
}
