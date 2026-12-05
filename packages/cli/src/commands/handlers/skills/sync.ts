import { EOL } from "node:os"
import { Effect } from "effect"
import { Global } from "@opencode/util/global"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { formatSync } from "../../../nitro/skills-report"
import { syncSkills } from "../../../nitro/sync"

export default Runtime.handler(
  Commands.commands.skills.commands.sync,
  Effect.fn("cli.skills.sync")(function* () {
    const global = yield* Global.Service
    const result = yield* Effect.promise(() => syncSkills({ config: global.config, cache: global.cache, force: true }))
    if (result.status === "failed") {
      process.stderr.write(`Skill sync failed: ${result.reason}. The cached skills are unchanged.${EOL}`)
      process.exitCode = 1
      return
    }
    const where = { config: global.config, cache: global.cache, home: global.home }
    process.stdout.write(["Skills synced.", ...formatSync(result.state, where)].join(EOL) + EOL)
    process.stdout.write(`Running sessions pick the change up on their next skill rescan; "reload" forces it.${EOL}`)
  }),
)
