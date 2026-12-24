/**
 * Secrets never reach the memory index. Everything written to disk passes through here first.
 *
 * Two jobs, deliberately separate: `redactSecrets` cleans a string, `inspectSecrets` reports what
 * kind of credential was found so the caller can tell the person their key was not saved. Neither
 * ever returns the secret itself, and a report carries kinds and counts only.
 */
export type SecretKind =
  | "private-key"
  | "github-token"
  | "api-key"
  | "aws-key"
  | "google-key"
  | "slack-token"
  | "jwt"
  | "bearer-token"
  | "url-credentials"
  | "assigned-secret"

const PATTERNS: ReadonlyArray<readonly [SecretKind, RegExp, string]> = [
  [
    "private-key",
    /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
    "[redacted:private-key]",
  ],
  ["github-token", /\bgithub_pat_[A-Za-z0-9_]{20,}/g, "[redacted:github-token]"],
  ["github-token", /\bgh[pousr]_[A-Za-z0-9]{20,}/g, "[redacted:github-token]"],
  ["api-key", /\b(?:sk|rk|pk)-(?:ant-|or-|proj-)?[A-Za-z0-9_-]{16,}/g, "[redacted:api-key]"],
  ["aws-key", /\bAKIA[0-9A-Z]{16}\b/g, "[redacted:aws-key]"],
  ["google-key", /\bAIza[0-9A-Za-z_-]{30,}/g, "[redacted:google-key]"],
  ["slack-token", /\bxox[baprs]-[A-Za-z0-9-]{10,}/g, "[redacted:slack-token]"],
  ["jwt", /\bey[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g, "[redacted:jwt]"],
  ["bearer-token", /(Bearer\s+)[A-Za-z0-9._-]{12,}/gi, "$1[redacted:token]"],
  ["url-credentials", /([a-z][a-z0-9+.-]*:\/\/)[^\s/:@]+:[^\s/@]+@/gi, "$1[redacted]@"],
]

const ASSIGNED =
  /((?:password|passwd|pwd|secret|token|api[_-]?key|authorization|client[_-]?secret)\s*[:=]\s*)("[^"\n]*"|'[^'\n]*'|[^\s,;"'\n]{6,})/gi

export interface SecretFinding {
  kind: SecretKind
  count: number
}

/** What kinds of credential this text contains, with counts and nothing else. */
export function inspectSecrets(text: string): SecretFinding[] {
  if (!text) return []
  const findings: SecretFinding[] = []
  for (const [kind, pattern] of PATTERNS) {
    const count = [...text.matchAll(new RegExp(pattern.source, pattern.flags))].length
    if (count > 0) findings.push({ kind, count })
  }
  const assigned = [...text.matchAll(new RegExp(ASSIGNED.source, ASSIGNED.flags))].length
  if (assigned > 0) findings.push({ kind: "assigned-secret", count: assigned })
  return findings
}

export function redactSecrets(text: string): string {
  if (!text) return ""
  let out = text
  for (const [, pattern, label] of PATTERNS) out = out.replace(pattern, label)
  out = out.replace(ASSIGNED, (_match, prefix: string) => prefix + "[redacted]")
  return out
}

export function hasSecret(text: string): boolean {
  return redactSecrets(text) !== text
}

/** One line a caller can show the person, or "" when nothing was found. */
export function describeFindings(findings: SecretFinding[]): string {
  if (!findings.length) return ""
  const total = findings.reduce((sum, finding) => sum + finding.count, 0)
  const kinds = [...new Set(findings.map((finding) => finding.kind))].join(", ")
  return `${total} credential${total === 1 ? "" : "s"} found (${kinds}) and kept out of memory`
}

/**
 * A line for the person, when their own message looks like it carries a credential. It names the
 * kinds and the count and never repeats the value, and it changes nothing: the message is stored as
 * typed, because rewriting someone's own words is worse than telling them.
 */
export function secretWarning(text: string): string | undefined {
  const findings = inspectSecrets(text)
  if (findings.length === 0) return undefined
  const total = findings.reduce((sum, finding) => sum + finding.count, 0)
  const kinds = [...new Set(findings.map((finding) => finding.kind))].join(", ")
  return `This message looks like it carries ${total === 1 ? "a credential" : `${total} credentials`} (${kinds}). It is saved in this session exactly as you typed it and was not changed; revoke it if you did not mean to paste it.`
}
