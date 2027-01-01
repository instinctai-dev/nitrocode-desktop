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
  /**
   * `oauth`: the server runs its own OAuth flow and needs nothing from the person.
   * `token`: the person pastes a credential.
   * `oauth-client`: the server needs an OAuth client the person creates first, then the flow runs.
   */
  readonly auth: "oauth" | "token" | "oauth-client"
  readonly token?: { readonly label: string; readonly hint: string }
  readonly client?: { readonly label: string; readonly hint: string }
  readonly server: (input: {
    readonly token?: string
    readonly clientID?: string
    readonly clientSecret?: string
  }) => ConfigMCP.Server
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
    id: "google-drive",
    name: "Google Drive",
    description:
      "Search and read your Drive files through Google's MCP server. Needs a Google Cloud OAuth client for your own account before it can sign in.",
    auth: "oauth-client",
    client: {
      label: "Google Cloud OAuth client id and secret",
      hint: "In the Google Cloud console, use Personal mode onboarding to create an OAuth 2.0 client for your account, then paste its id and secret here. This is not one click like Notion.",
    },
    // `v1self` is the toolset for hosts that do not support form-mode elicitation, which Nitro's client does not.
    server: (input) => ({
      type: "remote",
      url: "https://drivemcp.googleapis.com/mcp/v1self",
      ...(input.clientID && input.clientSecret
        ? { oauth: { client_id: input.clientID, client_secret: input.clientSecret } }
        : {}),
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
