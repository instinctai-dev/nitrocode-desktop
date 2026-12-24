import { EOL } from "node:os"
import { Effect } from "effect"
import { Global } from "@opencode/util/global"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { forget } from "../../../nitro/memory-report"

export default Runtime.handler(
  Commands.commands.memory.commands.forget,
  Effect.fn("cli.memory.forget")(function* (input) {
    const global = yield* Global.Service
    process.stdout.write(
      (forget(global.config, input.id)
        ? `Forgot session ${input.id}.`
        : `No session ${input.id} in memory. Run "memory" to see the ids.`) + EOL,
    )
  }),
)
