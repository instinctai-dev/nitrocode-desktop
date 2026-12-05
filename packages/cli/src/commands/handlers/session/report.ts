/**
 * A session as one self-contained HTML file: no scripts, no external styles or fonts, so it opens offline on a phone
 * and can be sent to someone who does not have Nitro Code.
 *
 * Tool inputs and outputs are deliberately left out. They can hold file contents, tokens and paths, and this report is
 * meant to be handed to someone else.
 */
import { Schema } from "effect"
import { SessionTransfer } from "@opencode/schema/session-transfer"
import type { TokenUsage } from "@opencode/schema/token-usage"

/** The transfer payload as the CLI receives it: timestamps are epoch millis, not decoded date objects. */
export type ReportData = Schema.Schema.Type<ReturnType<typeof encoded>>

const encoded = () => Schema.toEncoded(SessionTransfer.Data)

const escape = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")

const when = (value: unknown) => {
  const millis =
    typeof value === "number"
      ? value
      : typeof value === "object" && value !== null && "epochMillis" in value
        ? Number((value as { epochMillis: number }).epochMillis)
        : Number.NaN
  const date = new Date(millis)
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().replace("T", " ").slice(0, 16) + " UTC"
}

const money = (cost: number) => "$" + cost.toFixed(4)

const tokens = (value: TokenUsage.Info) => {
  const parts = [`${value.input} in`, `${value.output} out`]
  if (value.reasoning) parts.push(`${value.reasoning} reasoning`)
  if (value.cache.read || value.cache.write) parts.push(`${value.cache.read} cached`)
  return parts.join(" · ")
}

const style = `
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 1.5rem 1rem 4rem; font: 15px/1.55 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; background: #fbfbfa; color: #1c1c1a; }
  main { max-width: 46rem; margin: 0 auto; }
  header { border-bottom: 1px solid #e3e3df; padding-bottom: 1rem; margin-bottom: 1.5rem; }
  h1 { font-size: 1.35rem; margin: 0 0 .35rem; }
  .meta { color: #6b6b66; font-size: .8rem; }
  .meta span + span::before { content: " · "; }
  .turn { margin: 0 0 1.25rem; }
  .who { font-size: .72rem; letter-spacing: .04em; text-transform: uppercase; color: #6b6b66; margin-bottom: .25rem; }
  .user .body { background: #eef2f7; border-radius: .6rem; padding: .7rem .85rem; white-space: pre-wrap; }
  .assistant .body { padding: 0 .1rem; }
  .assistant .body p { margin: 0 0 .6rem; }
  .notice { border-left: 3px solid #d9b45a; background: #fdf7e6; padding: .5rem .7rem; border-radius: 0 .4rem .4rem 0; font-size: .88rem; margin: .4rem 0; }
  .failure { border-left: 3px solid #c1553f; background: #fdeeea; padding: .5rem .7rem; border-radius: 0 .4rem .4rem 0; font-size: .88rem; }
  details { margin: .35rem 0; font-size: .86rem; }
  summary { cursor: pointer; color: #4a4a45; }
  pre { background: #f2f2ef; padding: .6rem .7rem; border-radius: .4rem; overflow-x: auto; font-size: .8rem; }
  .quiet { color: #6b6b66; font-size: .82rem; }
  @media (prefers-color-scheme: dark) {
    body { background: #17171a; color: #e8e8e4; }
    header { border-color: #303035; }
    .user .body { background: #22262d; }
    .notice { background: #2c2718; border-color: #8a7130; }
    .failure { background: #2e1d1a; border-color: #a04a37; }
    pre { background: #212125; }
  }
`

const paragraphs = (text: string) =>
  text
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => `<p dir="auto">${escape(part).replaceAll("\n", "<br>")}</p>`)
    .join("\n")

export function renderHtml(data: ReportData): string {
  const info = data.info
  const title = info.title?.trim() || info.id
  const header = [
    `<h1 dir="auto">${escape(title)}</h1>`,
    `<div class="meta">`,
    `<span>${escape(info.id)}</span>`,
    `<span>${escape(info.location.directory)}</span>`,
    `<span>${when(info.time.created)}</span>`,
    info.model ? `<span>${escape(info.model.providerID + "/" + info.model.id)}</span>` : "",
    `<span>${escape(tokens(info.tokens))}</span>`,
    `<span>${escape(money(info.cost))}</span>`,
    info.outcome ? `<span>${escape(info.outcome)}</span>` : "",
    `</div>`,
  ].join("")

  const turns: string[] = []
  for (const message of data.messages) {
    if (message.type === "user") {
      turns.push(
        `<section class="turn user"><div class="who">You · ${escape(when(message.time.created))}</div>` +
          `<div class="body" dir="auto">${escape(message.text)}</div>` +
          (message.files?.length ? `<div class="quiet">${message.files.length} file(s) attached</div>` : "") +
          `</section>`,
      )
      continue
    }
    if (message.type === "assistant") {
      const body: string[] = []
      for (const part of message.content) {
        if (part.type === "text") body.push(paragraphs(part.text))
        if (part.type === "reasoning")
          body.push(`<details><summary>Thinking</summary><div dir="auto">${escape(part.text)}</div></details>`)
        if (part.type === "tool") {
          const state = part.state
          const outcome = state.status === "error" ? escape(state.error.message) : escape(state.status)
          body.push(`<div class="quiet">${escape(part.name)} · ${outcome}</div>`)
        }
      }
      if (message.error) body.push(`<div class="failure" dir="auto">${escape(message.error.message)}</div>`)
      turns.push(
        `<section class="turn assistant"><div class="who">${escape(message.agent)} · ${escape(message.model.providerID + "/" + message.model.id)} · ${escape(when(message.time.created))}</div>` +
          `<div class="body">${body.join("\n")}</div></section>`,
      )
      continue
    }
    if (message.type === "synthetic") {
      turns.push(`<div class="notice" dir="auto">${escape(message.text)}</div>`)
      continue
    }
    if (message.type === "system") {
      turns.push(`<div class="quiet" dir="auto">${escape(message.description ?? message.text)}</div>`)
      continue
    }
    if (message.type === "shell") {
      turns.push(
        `<details><summary>${escape(message.command)} · ${escape(message.status)}</summary>` +
          (message.output ? `<pre dir="auto">${escape(message.output.output)}</pre>` : "") +
          `</details>`,
      )
      continue
    }
    if (message.type === "compaction") {
      turns.push(
        `<details><summary>Context compacted (${escape(message.status)})</summary><div dir="auto">${escape(
          message.status === "failed" ? message.error.message : message.summary,
        )}</div></details>`,
      )
      continue
    }
    if (message.type === "idle" && message.outcome !== "succeeded") {
      turns.push(`<div class="quiet">Turn ${escape(message.outcome)}</div>`)
    }
  }

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<style>${style}</style>
</head>
<body>
<main>
<header>${header}</header>
${turns.join("\n")}
</main>
</body>
</html>
`
}
