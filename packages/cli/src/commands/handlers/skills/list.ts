import { EOL } from "node:os"
import { Effect } from "effect"
import { OpenCode } from "@opencode/client"
import { Service } from "@opencode/client/effect/service"
import { Global } from "@opencode/util/global"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { ServerConnection } from "../../../services/server-connection"
import { formatSkills } from "../../../nitro/skills-report"
import { readSyncState } from "../../../nitro/sync"

export default Runtime.handler(
  Commands.commands.skills,
  Effect.fn("cli.skills.list")(function* () {
    const global = yield* Global.Service
    const { endpoint } = yield* ServerConnection.resolve()
    const client = OpenCode.make({ baseUrl: endpoint.url, headers: Service.headers(endpoint) })
    const list = () => client.skill.list({ location: { directory: process.cwd() } })
    // The server fills its skill list in the background after it boots, so wait until the count stops changing.
    let response = yield* Effect.promise(list)
    for (let tries = 0; tries < 20; tries++) {
      yield* Effect.sleep("500 millis")
      const next = yield* Effect.promise(list)
      const settled = next.data.length === response.data.length && next.data.length > 0
      response = next
      if (settled) break
    }
    const where = { config: global.config, cache: global.cache, home: global.home }
    process.stdout.write(formatSkills(response.data, where, readSyncState(global.cache)) + EOL)
  }),
)
