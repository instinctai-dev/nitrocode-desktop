// One order for every list that ranks providers: the Popular sections in Settings and the connect dialog, and
// the model pickers.
export const popularProviders = [
  "opencode-go",
  "opencode",
  "google-ai-plan",
  "openai",
  "anthropic",
  "claude-agent",
  "github-copilot",
  "google",
  "openrouter",
  "vercel",
]

// Providers a person can run without paying: each serves a model on a free tier, so a session that runs out of one
// can continue on the next. Ordered by how much free capacity the provider gives, widest first.
export const freeProviders = ["openrouter", "google", "groq", "cerebras", "nvidia", "kilo"]
