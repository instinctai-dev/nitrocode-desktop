import { resolveChannel } from "./utils"

const arg = process.argv[2]

const channel = arg === "dev" || arg === "beta" || arg === "prod" ? arg : resolveChannel()

const appId = channel === "prod" ? "dev.nitro.code" : `ai.opencode.desktop.${channel}`

const productName = channel === "prod" ? "Nitro Code" : `OpenCode ${channel.charAt(0).toUpperCase() + channel.slice(1)}`

const summary = `AI coding agent for your desktop${channel !== "prod" ? ` (${channel})` : ""}`

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<component type="desktop-application">
  <id>${appId}</id>

  <metadata_license>CC0-1.0</metadata_license>
  <project_license>MIT</project_license>

  <name>${productName}</name>
  <summary>${summary}</summary>

  <developer id="web.app.nitro-code">
    <name>Nitro Code</name>
  </developer>

  <description>
    <p>
      Nitro Code is an AI coding agent for your desktop. Bring your own provider key, work in Arabic or English.
    </p>
  </description>

  <launchable type="desktop-id">${appId}.desktop</launchable>

  <content_rating type="oars-1.1" />

  <url type="bugtracker">https://github.com/instinctai-dev/nitrocode-desktop/issues</url>
  <url type="homepage">https://nitro-code.web.app</url>
  <url type="vcs-browser">https://github.com/instinctai-dev/nitrocode-desktop</url>

  <screenshots>
    <screenshot type="default">
      <image>https://raw.githubusercontent.com/instinctai-dev/nitrocode-desktop/main/docs/screenshots/session.png</image>
    </screenshot>
  </screenshots>
</component>
`

await Bun.write(`resources/${appId}.metainfo.xml`, xml)

console.log(`Generated metainfo for ${channel} at resources/${appId}.metainfo.xml`)
