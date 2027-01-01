import { describe, expect, test } from "bun:test"
import { applyPatch } from "@opencode/core/config"
import { ConnectorPresets } from "@opencode/core/connector/presets"

describe("connector presets", () => {
  test("GitHub sends a pasted token as a bearer header", () => {
    const server = ConnectorPresets.find("github")?.server({ token: "ghp_not_a_real_token" })
    expect(server).toEqual({
      type: "remote",
      url: "https://api.githubcopilot.com/mcp/",
      headers: { Authorization: "Bearer ghp_not_a_real_token" },
    })
  })

  test("GitHub without a token carries no header", () => {
    expect(ConnectorPresets.find("github")?.server({})).toEqual({
      type: "remote",
      url: "https://api.githubcopilot.com/mcp/",
    })
  })

  test("Notion leaves OAuth to the MCP client", () => {
    const preset = ConnectorPresets.find("notion")
    expect(preset?.auth).toBe("oauth")
    expect(preset?.server({})).toEqual({ type: "remote", url: "https://mcp.notion.com/mcp" })
    // `oauth: false` would turn the server's own OAuth flow off, which is what this connector relies on.
    expect(JSON.stringify(preset?.server({}))).not.toContain("oauth")
  })

  test("Google Drive carries the OAuth client the person creates", () => {
    const server = ConnectorPresets.find("google-drive")?.server({ clientID: "id.apps.googleusercontent.com", clientSecret: "secret" })
    expect(server).toEqual({
      type: "remote",
      url: "https://drivemcp.googleapis.com/mcp/v1self",
      oauth: { client_id: "id.apps.googleusercontent.com", client_secret: "secret" },
    })
    expect(ConnectorPresets.find("google-drive")?.auth).toBe("oauth-client")
    // Without a client it still describes the server, so the UI can explain what is missing instead of failing.
    expect(ConnectorPresets.find("google-drive")?.server({})).toEqual({
      type: "remote",
      url: "https://drivemcp.googleapis.com/mcp/v1self",
    })
  })

  test("every preset has an id, a name and a description", () => {
    for (const preset of ConnectorPresets.all) {
      expect(preset.id.length).toBeGreaterThan(0)
      expect(preset.name.length).toBeGreaterThan(0)
      expect(preset.description.length).toBeGreaterThan(0)
    }
  })
})

describe("writing a connector into the config", () => {
  test("it lands under mcp.servers and the rest of the file is untouched", () => {
    const before = `{\n  "shell": "zsh"\n}\n`
    const after = applyPatch(before, {
      mcp_servers: {
        github: { type: "remote", url: "https://api.githubcopilot.com/mcp/" },
      },
    })
    const parsed = JSON.parse(after)

    expect(parsed.shell).toBe("zsh")
    expect(parsed.mcp.servers.github).toEqual({ type: "remote", url: "https://api.githubcopilot.com/mcp/" })
  })

  test("a second connector joins the first", () => {
    const first = applyPatch(`{}\n`, {
      mcp_servers: { github: { type: "remote", url: "https://api.githubcopilot.com/mcp/" } },
    })
    const second = applyPatch(first, { mcp_servers: { notion: { type: "remote", url: "https://mcp.notion.com/mcp" } } })
    const parsed = JSON.parse(second)

    expect(Object.keys(parsed.mcp.servers).sort()).toEqual(["github", "notion"])
  })
})
