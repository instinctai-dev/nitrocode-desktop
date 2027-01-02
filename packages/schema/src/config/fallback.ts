export * as ConfigFallback from "./fallback.js"

import { Schema } from "effect"
import { optional } from "../schema.js"
import { ConfigModel } from "./model.js"

/**
 * What a step does when its model runs out of free capacity. On by default: a session keeps going on the next free
 * model instead of stopping. `models` replaces the built-in free chain with the person's own order, and `allowPaid`
 * lets that chain reach a model that costs money, which stays off until someone turns it on.
 */
export class Info extends Schema.Class<Info>("Config.Fallback")({
  enabled: Schema.Boolean.pipe(optional).annotate({
    description: "Continue a step on the next free model when its own runs out of free capacity. Defaults to true.",
  }),
  models: Schema.Array(ConfigModel.Selection).pipe(optional).annotate({
    description: "Models to try, in order, when the current one is rate limited or out of quota. Defaults to the free chain.",
  }),
  allowPaid: Schema.Boolean.pipe(optional).annotate({
    description: "Let the fallback chain reach a model that costs money. Defaults to false.",
  }),
}) {}
