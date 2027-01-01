export * as ConnectorPresets from "./presets.js"

import type { ConfigMCP } from "@opencode/schema/config/mcp"

/**
 * A connector is a curated MCP server: adding one writes it into `mcp.servers` and lets the existing MCP connection
 * and OAuth layer do the rest. A new connector is one entry here, not a new integration.
 */
export interface Preset {
  readonly id: string
  readonly name: string
  readonly description: string
  /** `oauth`: the server runs its own OAuth flow. `token`: the person pastes a credential first. */
  readonly auth: "oauth" | "token"
  readonly token?: { readonly label: string; readonly hint: string }
  readonly server: (input: { readonly token?: string }) => ConfigMCP.Server
}

export const all: readonly Preset[] = [
  {
    id: "github",
    name: "GitHub",
    description: "Repositories, issues and pull requests through GitHub's hosted MCP server.",
    auth: "token",
    token: {
      label: "Personal access token",
      hint: "Create one at github.com/settings/tokens with the scopes you want Nitro Code to have.",
    },
    server: (input) => ({
      type: "remote",
      url: "https://api.githubcopilot.com/mcp/",
      ...(input.token ? { headers: { Authorization: `Bearer ${input.token}` } } : {}),
    }),
  },
  {
    id: "notion",
    name: "Notion",
    description: "Search, read and update pages and databases. Notion's hosted MCP server signs in with OAuth.",
    auth: "oauth",
    server: () => ({ type: "remote", url: "https://mcp.notion.com/mcp" }),
  },
]

export const find = (id: string) => all.find((preset) => preset.id === id)
