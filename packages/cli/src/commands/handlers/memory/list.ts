import { EOL } from "node:os"
import { Effect } from "effect"
import { Global } from "@opencode/util/global"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { formatList, readRecords } from "../../../nitro/memory-report"

export default Runtime.handler(
  Commands.commands.memory,
  Effect.fn("cli.memory.list")(function* () {
    const global = yield* Global.Service
    process.stdout.write(formatList(readRecords(global.config)) + EOL)
  }),
)
