import { EOL } from "node:os"
import { Effect } from "effect"
import { Global } from "@opencode/util/global"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { formatStats, readRecords } from "../../../nitro/memory-report"

export default Runtime.handler(
  Commands.commands.memory.commands.stats,
  Effect.fn("cli.memory.stats")(function* () {
    const global = yield* Global.Service
    process.stdout.write(formatStats(global.config, readRecords(global.config)) + EOL)
  }),
)
