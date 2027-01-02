export * as FreeModel from "./free-model.js"

/**
 * What "free" means for a model a session may move to when the one it was on runs out: the person pays nothing for
 * it. A catalog price of zero is one way a model is free; a provider's own free tier is the other, and the catalog
 * still lists that provider's paid rate for the same model, so the two have to be read separately.
 */

/** OpenRouter's own convention for a model it serves at no charge: the id ends with `:free`. */
export const FREE_SUFFIX = ":free"

/** The models each provider serves on a free tier. Short on purpose: one model per provider is enough to keep a
 *  session going, and a longer list would claim capacity nobody checked. */
const tiers: Readonly<Record<string, ReadonlyArray<string>>> = {
  google: ["gemini-flash-lite-latest", "gemini-2.5-flash-lite", "gemini-2.5-flash"],
  groq: ["llama-3.3-70b-versatile", "openai/gpt-oss-120b", "llama-3.1-8b-instant"],
  cerebras: ["gpt-oss-120b", "qwen-3.8-27b"],
  nvidia: ["z-ai/glm-5.3-flash", "minimaxai/minimax-m3.1-flash"],
}

/** The order a session walks free providers in: widest free capacity first, a paid-plan provider last. */
export const order: ReadonlyArray<string> = ["opencode", "openrouter", "google", "groq", "cerebras", "nvidia"]

export const isFreeID = (modelID: string) => modelID.endsWith(FREE_SUFFIX)

export const isFreeTier = (providerID: string, modelID: string) => tiers[providerID]?.includes(modelID) ?? false

/** A model costs nothing when every price the catalog lists for it is zero. */
export const costsNothing = (cost: ReadonlyArray<{ readonly input: number; readonly output: number }>) =>
  cost.length > 0 && cost.every((entry) => entry.input === 0 && entry.output === 0)

/** Whether a session may continue on this model without spending the person's money. */
export const isFree = (model: {
  readonly id: string
  readonly providerID: string
  readonly cost: ReadonlyArray<{ readonly input: number; readonly output: number }>
}) => costsNothing(model.cost) || isFreeID(model.id) || isFreeTier(model.providerID, model.id)

/** Where a provider sits in the free chain; unknown providers go last. */
export const rank = (providerID: string) => {
  const index = order.indexOf(providerID)
  return index < 0 ? order.length : index
}

export interface Candidate {
  readonly id: string
  readonly providerID: string
  readonly cost: ReadonlyArray<{ readonly input: number; readonly output: number }>
}

/** `provider/model`, the way a config names a model and the way a step remembers the ones it already left. */
export const key = (model: { readonly providerID: string; readonly id: string }) => `${model.providerID}/${model.id}`

/**
 * The next model to finish a request with: the person's own chain when they set one, otherwise the free chain in
 * its own order. A model that already failed, or that this step already left, is never offered again.
 */
export const choose = <T extends Candidate>(input: {
  readonly available: ReadonlyArray<T>
  readonly failed: { readonly id: string; readonly providerID: string }
  readonly exclude: ReadonlySet<string>
  readonly models?: ReadonlyArray<{ readonly providerID: string; readonly model: string }>
  readonly allowPaid: boolean
}): T | undefined => {
  const usable = input.available.filter(
    (model) =>
      (input.allowPaid || isFree(model)) && key(model) !== key(input.failed) && !input.exclude.has(key(model)),
  )
  const configured = input.models
    ?.map((selection) => usable.find((model) => key(model) === `${selection.providerID}/${selection.model}`))
    .find((model) => model !== undefined)
  return configured ?? [...usable].sort((a, b) => rank(a.providerID) - rank(b.providerID))[0]
}
