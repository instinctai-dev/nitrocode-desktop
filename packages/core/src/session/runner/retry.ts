export * as SessionRunnerRetry from "./retry.js"

import { AIError } from "@opencode/ai/effect"
import { Agent } from "@opencode/schema/agent"
import { Model } from "@opencode/schema/model"
import { SessionError } from "@opencode/schema/session-error"
import { Clock, Duration, Effect } from "effect"
import { Bus } from "../../bus.js"
import { ModelRetry } from "../../model-retry.js"
import type { PluginHooks } from "../../plugin/hooks.js"
import { SessionEvent } from "../event.js"
import { SessionMessage } from "../message.js"
import { SessionSchema } from "../schema.js"

interface Input {
  readonly cause: AIError
  readonly error: SessionError.Error
  readonly agent: Agent.ID
  readonly model: Model.Ref
  readonly hook: (event: PluginHooks.Domains["session"]["retry"]) => Effect.Effect<void>
  readonly retry: boolean
}

export interface Decision {
  readonly retry: true
  readonly attempt: number
  readonly delay: number
  /** Set when the next attempt runs on another model, because this one is rate limited or out of quota. */
  readonly model?: Model.Ref
  /** Which of the two it was, so the session can say it in the words that match. */
  readonly cause?: "rate-limit" | "quota"
}

// Limits that belong to the account rather than to the model: a plan, a budget, or a workspace cap. Their message
// already says what to change, and moving to another model would hide that or spend money nobody approved.
const accountLimits = new Set([
  "provider.budget-limit",
  "provider.model-budget-limit",
  "provider.go-limit",
  "provider.free-limit",
  "provider.chatgpt-limit",
  "provider.chatgpt-workspace-limit",
])

/** Chooses another model to finish the request with; the caller owns which models are acceptable. */
export type Fallback = (failed: Model.Ref) => Effect.Effect<Model.Ref | undefined>

export const policy = (sessionID: SessionSchema.ID, fallback?: Fallback) =>
  Effect.gen(function* () {
    const decide = yield* ModelRetry.policy
    return (input: Input) =>
      Effect.gen(function* () {
        const next = yield* decide(input)
        if (next) {
          const event: PluginHooks.Domains["session"]["retry"] = {
            sessionID,
            agent: input.agent,
            model: input.model,
            error: input.error,
            attempt: next.attempt,
            decision: next.retry ? { retry: true, delay: next.delay } : { retry: false },
          }
          yield* input.hook(event)
          if (event.decision.retry) {
            const normalized =
              Number.isFinite(event.decision.delay) && event.decision.delay >= 0
                ? Math.ceil(event.decision.delay)
                : next.delay
            return { retry: true as const, attempt: next.attempt, delay: normalized }
          }
        }
        // Retries on this model are spent. A rate limit or an exhausted quota is that model's problem, so the step
        // moves to another model instead of failing. The caller only ever offers free ones: a silent switch that
        // spends the person's money is worse than the failure.
        if (accountLimits.has(input.error.type)) return { retry: false as const }
        const reason = input.cause.reason._tag
        if (reason !== "RateLimit" && reason !== "QuotaExceeded") return { retry: false as const }
        const model = fallback === undefined ? undefined : yield* fallback(input.model)
        if (model === undefined) return { retry: false as const }
        return {
          retry: true as const,
          attempt: 1,
          delay: 0,
          model,
          cause: reason === "RateLimit" ? ("rate-limit" as const) : ("quota" as const),
        }
      })
  })

export const make = (bus: Bus.Interface, sessionID: SessionSchema.ID, fallback?: Fallback) =>
  Effect.gen(function* () {
    const decide = yield* policy(sessionID, fallback)
    const wait = (input: {
      readonly decision: Decision
      readonly assistantMessageID: SessionMessage.ID
      readonly error: SessionError.Error
    }) =>
      Effect.gen(function* () {
        const scheduled = yield* Clock.currentTimeMillis
        yield* bus.publish(SessionEvent.RetryScheduled, {
          sessionID,
          assistantMessageID: input.assistantMessageID,
          attempt: input.decision.attempt,
          at: scheduled + input.decision.delay,
          error: input.error,
        })
        const remaining = Math.max(0, scheduled + input.decision.delay - (yield* Clock.currentTimeMillis))
        yield* Effect.sleep(Duration.millis(remaining))
      })
    return { decide, wait }
  })
