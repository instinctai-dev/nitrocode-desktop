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

/** Why a step is looking for another model, in the words the session says it in. */
export type SwitchCause = "rate-limit" | "quota" | "free-limit" | "provider-error"

export interface Decision {
  readonly retry: true
  readonly attempt: number
  readonly delay: number
  /** Set when the next attempt runs on another model, because this one is rate limited, out of quota, or refusing. */
  readonly model?: Model.Ref
  /** Why it moved, so the session can say it in the words that match. */
  readonly cause?: SwitchCause
}

// Limits that belong to the person rather than to the model: a budget or a workspace cap. Their message already says
// what to change, and moving to another model would hide that or spend money nobody approved. A used-up free
// allowance and a lapsed plan are not on this list: those are the model's own limits, and the session continues on
// another free model instead of stopping.
const accountLimits = new Set(["provider.budget-limit", "provider.model-budget-limit"])

/**
 * The failures another model can answer: this model's quota, its rate limit, its free allowance, or a provider that
 * stopped answering. A refusal, a bad tool call or a request the provider rejected are about the work, not the
 * model, so they never move the session to a different one.
 */
const switchCause = (error: SessionError.Error): SwitchCause | undefined => {
  switch (error.type) {
    case "provider.rate-limit":
      return "rate-limit"
    case "provider.free-limit":
      return "free-limit"
    case "provider.quota":
    case "provider.go-limit":
      return "quota"
    case "provider.internal":
    case "provider.unknown":
      return "provider-error"
    default:
      return undefined
  }
}

/** Chooses another model to finish the request with; the caller owns which models are acceptable. */
export type Fallback = (failed: Model.Ref) => Effect.Effect<Model.Ref | undefined>

/** Whether the model that failed costs nothing, so moving off it cannot spend the person's money. */
export type Free = (failed: Model.Ref) => Effect.Effect<boolean>

export const policy = (sessionID: SessionSchema.ID, fallback?: Fallback, free?: Free) =>
  Effect.gen(function* () {
    const decide = yield* ModelRetry.policy
    const move = (input: Input, cause: SwitchCause) =>
      Effect.gen(function* () {
        const model = fallback === undefined ? undefined : yield* fallback(input.model)
        if (model === undefined) return undefined
        const event: PluginHooks.Domains["session"]["retry"] = {
          sessionID,
          agent: input.agent,
          model: input.model,
          error: input.error,
          attempt: 1,
          decision: { retry: true, delay: 0 },
        }
        yield* input.hook(event)
        if (!event.decision.retry) return undefined
        return { retry: true as const, attempt: 1, delay: 0, model, cause }
      })
    return (input: Input) =>
      Effect.gen(function* () {
        const cause = switchCause(input.error)
        // A free model that says it is out is not a hiccup to wait out: another free model can finish the request
        // now, and the retry allowance would only stall the session for a minute to reach the same place.
        if (cause !== undefined && (free === undefined ? false : yield* free(input.model))) {
          const moved = yield* move(input, cause)
          if (moved !== undefined) return moved
        }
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
        if (accountLimits.has(input.error.type) || cause === undefined) return { retry: false as const }
        const moved = yield* move(input, cause)
        return moved ?? { retry: false as const }
      })
  })

export const make = (bus: Bus.Interface, sessionID: SessionSchema.ID, fallback?: Fallback, free?: Free) =>
  Effect.gen(function* () {
    const decide = yield* policy(sessionID, fallback, free)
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
