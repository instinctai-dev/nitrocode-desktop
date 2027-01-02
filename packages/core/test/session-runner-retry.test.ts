import { describe, expect, test } from "bun:test"
import {
  AIError,
  HttpContext,
  InvalidRequestError,
  ProviderInternalError,
  QuotaExceededError,
  RateLimitError,
  TransportError,
} from "@opencode/ai/effect"
import { ModelRetry } from "@opencode/core/model-retry"
import { Agent } from "@opencode/schema/agent"
import { Model } from "@opencode/schema/model"
import { Provider } from "@opencode/core/provider"
import { SessionSchema } from "@opencode/core/session/schema"
import { SessionRunnerRetry } from "@opencode/core/session/runner/retry"
import { toSessionError } from "@opencode/core/session/to-session-error"
import { Clock, Duration, Effect } from "effect"
import { TestClock } from "effect/testing"
import { it } from "./lib/effect"

const timeout = new AIError({
  reason: new TransportError({ message: "Timed out", transport: "http", operation: "request", code: "Timeout" }),
})
const internal = new AIError({ reason: new ProviderInternalError({ message: "internal" }) })
const rateLimited = new AIError({ reason: new RateLimitError({ message: "Provider returned error" }) })
const dnsFailure = new AIError({
  reason: new TransportError({
    message: "getaddrinfo ENOTFOUND opencode.ai",
    transport: "http",
    operation: "request",
    code: "ENOTFOUND",
    url: "https://opencode.ai/zen/v1/responses",
  }),
})
const freeLimit = new AIError({
  reason: new QuotaExceededError({
    message: "Free usage limit reached.",
    body: JSON.stringify({ error: { type: "FreeUsageLimitError" } }),
  }),
})
const rejected = new AIError({ reason: new InvalidRequestError({ message: "unknown tool" }) })
const refused = new AIError({
  reason: new TransportError({
    message: "Unable to connect",
    transport: "http",
    operation: "request",
    code: "ECONNREFUSED",
  }),
})

const input = (cause: AIError) => ({
  cause,
  error: toSessionError(cause),
  agent: Agent.ID.make("build"),
  model: Model.Ref.make({ id: Model.ID.make("model"), providerID: Provider.ID.make("provider") }),
  hook: () => Effect.void,
  retry: cause.isRetryable,
})

// Decisions for `count` consecutive failures of the same cause within one step.
const decisions = (cause: AIError, count: number) =>
  Effect.gen(function* () {
    const policy = yield* SessionRunnerRetry.policy(SessionSchema.ID.make("ses_retry"))
    return yield* decisionsWith(policy, cause, count)
  })

type PolicyInput = ReturnType<typeof input>

const decisionsWith = (
  policy: (value: PolicyInput) => Effect.Effect<{ readonly retry: boolean }>,
  cause: AIError,
  count: number,
) =>
  Effect.gen(function* () {
    const results: boolean[] = []
    for (let i = 0; i < count; i++) results.push((yield* policy(input(cause))).retry)
    return results
  })

describe("SessionRunnerRetry.policy", () => {
  it.effect("stops retrying transport timeouts after three attempts", () =>
    Effect.gen(function* () {
      expect(yield* decisions(timeout, 4)).toEqual([true, true, true, false])
    }),
  )

  it.effect("gives a rate-limited model two retries and then stops", () =>
    Effect.gen(function* () {
      expect(yield* decisions(rateLimited, 5)).toEqual([true, true, false, false, false])
    }),
  )

  it.effect("moves to the fallback model once a rate-limited model has no retries left", () =>
    Effect.gen(function* () {
      const next = Model.Ref.make({ id: Model.ID.make("nemotron-3-ultra"), providerID: Provider.ID.make("openrouter") })
      const policy = yield* SessionRunnerRetry.policy(SessionSchema.ID.make("ses_retry"), () => Effect.succeed(next))
      const results: Array<{ retry: boolean; model?: string; delay?: number }> = []
      for (let i = 0; i < 5; i++) {
        const decision = yield* policy(input(rateLimited))
        results.push({
          retry: decision.retry,
          ...(decision.retry ? { delay: decision.delay } : {}),
          ...(decision.retry && decision.model ? { model: decision.model.id } : {}),
        })
      }
      // Two retries on the failing model, then a move to the fallback with no wait.
      expect(results.slice(0, 3)).toEqual([
        { retry: true, delay: expect.any(Number) },
        { retry: true, delay: expect.any(Number) },
        { retry: true, delay: 0, model: next.id },
      ])
    }),
  )

  it.effect("says which cause moved the step, so the notice can be worded for it", () =>
    Effect.gen(function* () {
      const next = Model.Ref.make({ id: Model.ID.make("nemotron-3-ultra"), providerID: Provider.ID.make("openrouter") })
      const firstMove = (cause: AIError) =>
        Effect.gen(function* () {
          const policy = yield* SessionRunnerRetry.policy(SessionSchema.ID.make("ses_retry"), () =>
            Effect.succeed(next),
          )
          for (let i = 0; i < 5; i++) {
            const decision = yield* policy(input(cause))
            if (decision.retry && decision.model) return decision.cause
          }
          return "no move" as const
        })
      const quota = new AIError({ reason: new QuotaExceededError({ message: "out of quota" }) })
      expect(yield* firstMove(quota)).toBe("quota")
      expect(yield* firstMove(rateLimited)).toBe("rate-limit")
    }),
  )

  it.effect("fails instead of switching when no free model is offered", () =>
    Effect.gen(function* () {
      const policy = yield* SessionRunnerRetry.policy(SessionSchema.ID.make("ses_retry"), () =>
        Effect.succeed(undefined),
      )
      expect(yield* decisionsWith(policy, rateLimited, 5)).toEqual([true, true, false, false, false])
    }),
  )

  it.effect("keeps the general allowance for other transient failures", () =>
    Effect.gen(function* () {
      expect(yield* decisions(internal, 11)).toEqual([...Array(10).fill(true), false])
    }),
  )

  it.effect("keeps retrying an unreachable host for an hour with gaps of at most 30 seconds", () =>
    Effect.gen(function* () {
      const policy = yield* SessionRunnerRetry.policy(SessionSchema.ID.make("ses_retry"))
      const started = yield* Clock.currentTimeMillis
      const delays: number[] = []
      while (true) {
        const decision = yield* policy(input(dnsFailure))
        if (!decision.retry) break
        delays.push(decision.delay)
        yield* TestClock.adjust(Duration.millis(decision.delay))
      }
      const waited = (yield* Clock.currentTimeMillis) - started
      expect(delays.length).toBeGreaterThan(100)
      expect(Math.max(...delays)).toBeLessThanOrEqual(30_000)
      expect(waited).toBeGreaterThanOrEqual(Duration.toMillis(ModelRetry.UNREACHABLE_WINDOW))
      expect(waited).toBeLessThanOrEqual(Duration.toMillis(ModelRetry.UNREACHABLE_WINDOW) + 30_000)
    }),
  )

  it.effect("keeps a refused connection on the general allowance", () =>
    Effect.gen(function* () {
      expect(ModelRetry.isUnreachable(refused)).toBe(false)
      expect(yield* decisions(refused, 11)).toEqual([...Array(10).fill(true), false])
    }),
  )

  it.effect("moves off a free model the moment its free allowance is used up", () =>
    Effect.gen(function* () {
      const next = Model.Ref.make({ id: Model.ID.make("gemini-2.5-flash"), providerID: Provider.ID.make("google") })
      const policy = yield* SessionRunnerRetry.policy(
        SessionSchema.ID.make("ses_retry"),
        () => Effect.succeed(next),
        () => Effect.succeed(true),
      )
      // No retries on a model that has nothing left: the next free model answers now.
      expect(yield* policy(input(freeLimit))).toEqual({
        retry: true,
        attempt: 1,
        delay: 0,
        model: next,
        cause: "free-limit",
      })
    }),
  )

  it.effect("keeps the retries for a paid model that is only rate limited", () =>
    Effect.gen(function* () {
      const next = Model.Ref.make({ id: Model.ID.make("gemini-2.5-flash"), providerID: Provider.ID.make("google") })
      const policy = yield* SessionRunnerRetry.policy(
        SessionSchema.ID.make("ses_retry"),
        () => Effect.succeed(next),
        () => Effect.succeed(false),
      )
      const first = yield* policy(input(rateLimited))
      expect(first).toMatchObject({ retry: true, attempt: 2 })
      const second = yield* policy(input(rateLimited))
      expect(second).toMatchObject({ retry: true, attempt: 3 })
      expect(yield* policy(input(rateLimited))).toEqual({
        retry: true,
        attempt: 1,
        delay: 0,
        model: next,
        cause: "rate-limit",
      })
    }),
  )

  it.effect("never moves the session for a request the provider rejected", () =>
    Effect.gen(function* () {
      const next = Model.Ref.make({ id: Model.ID.make("gemini-2.5-flash"), providerID: Provider.ID.make("google") })
      const policy = yield* SessionRunnerRetry.policy(
        SessionSchema.ID.make("ses_retry"),
        () => Effect.succeed(next),
        () => Effect.succeed(true),
      )
      // A bad tool call is the work's problem, not the model's: the chain would only repeat it elsewhere.
      expect(yield* policy(input(rejected))).toEqual({ retry: false })
    }),
  )

  it.effect("moves to another model after a provider stops answering", () =>
    Effect.gen(function* () {
      const next = Model.Ref.make({ id: Model.ID.make("llama-3.3-70b-versatile"), providerID: Provider.ID.make("groq") })
      const policy = yield* SessionRunnerRetry.policy(SessionSchema.ID.make("ses_retry"), () => Effect.succeed(next))
      const results: Array<{ retry: boolean; model?: string }> = []
      for (let i = 0; i < 11; i++) {
        const decision = yield* policy(input(internal))
        results.push({ retry: decision.retry, ...(decision.retry && decision.model ? { model: decision.model.id } : {}) })
      }
      expect(results.slice(0, 10).every((entry) => entry.retry && entry.model === undefined)).toBe(true)
      expect(results[10]).toEqual({ retry: true, model: next.id })
    }),
  )

  it.effect("doesn't spend the general allowance on an unreachable host", () =>
    Effect.gen(function* () {
      const policy = yield* SessionRunnerRetry.policy(SessionSchema.ID.make("ses_retry"))
      for (let i = 0; i < 20; i++) expect((yield* policy(input(dnsFailure))).retry).toBe(true)
      const results: boolean[] = []
      for (let i = 0; i < 11; i++) results.push((yield* policy(input(internal))).retry)
      expect(results).toEqual([...Array(10).fill(true), false])
    }),
  )
})

describe("ModelRetry.retryOneShot", () => {
  it.effect("doesn't replay a call whose response was cut off by the network going down", () =>
    Effect.gen(function* () {
      let calls = 0
      const cutOff = new AIError({
        reason: new TransportError({
          message: "Network is down",
          transport: "http",
          operation: "read",
          code: "ENETDOWN",
        }),
      })
      yield* ModelRetry.retryOneShot(Effect.suspend(() => (calls++, Effect.fail(cutOff)))).pipe(Effect.flip)
      expect(calls).toBe(1)
    }),
  )

  it.effect("doesn't replay a call cut off after a successful response that said to retry", () =>
    Effect.gen(function* () {
      let calls = 0
      const cutOff = new AIError({
        reason: new TransportError({
          message: "Connection lost while reading the response: ECONNRESET",
          transport: "http",
          operation: "read",
          code: "ECONNRESET",
          http: new HttpContext({ url: "https://example.com", status: 200, headers: { "x-should-retry": "true" } }),
        }),
      })
      yield* ModelRetry.retryOneShot(Effect.suspend(() => (calls++, Effect.fail(cutOff)))).pipe(Effect.flip)
      expect(calls).toBe(1)
    }),
  )
})

describe("toSessionError", () => {
  test("names the network when the provider's host can't be reached", () => {
    expect(toSessionError(dnsFailure)).toEqual({
      type: "provider.transport",
      message: "Can't reach opencode.ai. Check the network connection. (getaddrinfo ENOTFOUND opencode.ai)",
    })
    expect(toSessionError(refused)).toEqual({ type: "provider.transport", message: "Unable to connect" })
  })
})
