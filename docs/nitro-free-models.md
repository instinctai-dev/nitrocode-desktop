# Free models, and what a session does when one runs out

Nitro Code ships with a free model. When it runs out, the session should keep going rather than stop with a
message about a limit. This note says how that works, which providers count as free, and how to point Nitro Code at
a gateway you run yourself.

## What happens when a model runs out

A step that fails for a reason another model could answer moves to the next model instead of ending:

| Failure | What happens |
| --- | --- |
| `provider.rate-limit` (429) | Retries twice on the same model, then moves |
| `provider.free-limit` (free allowance used up) | Moves at once, no retries |
| `provider.quota`, `provider.go-limit` | Retries, then moves |
| `provider.internal`, `provider.unknown` | Retries, then moves |
| A refusal, a rejected request, a bad tool call | Stays on the same model: the work is the problem, not the model |
| A budget or workspace cap | Stops: that is the person's money, and the message says what to change |

A free model that answers "limit reached" is left immediately: waiting out the retry allowance only stalls the
session to arrive at the same place. The session says which model it left and which one it continued on.

## What counts as free

A model is free when any of these is true:

- every price the catalog lists for it is zero;
- its id ends with `:free` (OpenRouter's own convention);
- the provider serves it on a free tier (`packages/schema/src/free-model.ts`).

The catalog prices a free-tier model at its paid rate, so the third rule is what keeps the chain from being empty
when a person has only free-tier keys.

## The chain

1. `fallback.models` from `opencode.json`, when set: the person's own order.
2. Otherwise: the built-in free chain, ordered by how much free capacity the provider gives: OpenCode, OpenRouter,
   Google, Groq, Cerebras, NVIDIA.

A model that already failed, or that this step already left, is never offered twice. Paid models are never offered
unless `fallback.allowPaid` is on, which is off by default: a silent switch that spends money is worse than the
failure it avoids.

```json
{
  "fallback": {
    "models": ["groq/llama-3.3-70b-versatile", "google/gemini-2.5-flash"],
    "allowPaid": false
  }
}
```

Set `"enabled": false` to stop at the first limit, as before.

## Free providers and where the key comes from

| Provider | Key | Note |
| --- | --- | --- |
| OpenRouter | openrouter.ai/keys | `:free` models; they are rate limited hard, which is why the chain moves off them |
| Google AI Studio | aistudio.google.com/apikey | Gemini Flash and Flash Lite on the free tier |
| Groq | console.groq.com/keys | Llama and gpt-oss on the free tier |
| Cerebras | cloud.cerebras.ai | gpt-oss-120b, qwen |
| NVIDIA NIM | build.nvidia.com | hosted NIM endpoints |
| Kilo | kilocode.ai | free models on the Kilo gateway |

A local model runner (Ollama and the like) is deliberately not part of this: the free chain is about hosted
providers a person can reach without running anything.

## Gateways

A gateway is a server that speaks the OpenAI API and forwards to whichever provider you point it at. Nitro Code can
use one as a provider with a custom base URL. Checked against GitHub on 2 January 2027:

| Project | Stars | Last push | Licence | Kind |
| --- | --- | --- | --- | --- |
| BerriAI/litellm | 66.5k | 2027-01-02 | custom (GitHub reports NOASSERTION, so read it) | self-hosted proxy |
| QuantumNous/new-api | 54.5k | 2027-01-02 | — | self-hosted relay |
| Kong/kong | 44.6k | 2026-12-25 | Apache-2.0 | gateway with an AI proxy plugin |
| Portkey-AI/gateway | 13.6k | 2026-11-20 | MIT | self-hosted gateway with guardrails |
| maximhq/bifrost | 10.8k | 2027-01-02 | Apache-2.0 | self-hosted gateway, MCP too |

Not recommended: `songquanpeng/one-api` (37.6k stars, last push 2026-01-09, a year quiet),
`tensorzero/tensorzero` (archived), `lm-sys/RouteLLM` (last push 2024-08), `aws-samples/bedrock-access-gateway`
(archived).

Every one of these needs a URL the person runs, so a one-click preset would be a lie: they get one
"OpenAI-compatible (custom base URL)" entry, and this table to choose a server from. The hosted routers
(OpenRouter, Kilo, ZenMux, LLM Gateway) are the ones worth a preset of their own, and they already have one.
