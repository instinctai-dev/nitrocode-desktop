import { EOL } from "node:os"
import { Effect } from "effect"
import { Global } from "@opencode/util/global"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { formatSearch, readRecords, search } from "../../../nitro/memory-report"

export default Runtime.handler(
  Commands.commands.memory.commands.search,
  Effect.fn("cli.memory.search")(function* (input) {
    const global = yield* Global.Service
    process.stdout.write(formatSearch(search(readRecords(global.config), input.query), input.query) + EOL)
  }),
)
