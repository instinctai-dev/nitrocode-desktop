---
name: security-no-secrets
description: Use before every commit or push, and when handling tokens, keys, passwords or user data. Prevents secrets in repos and covers a quick security review.
---

# No secrets in repos

Before commit/push run:
```
git ls-files | xargs grep -nEI "(api[_-]?key|secret|token|passwd|password|private[_-]?key|BEGIN [A-Z ]*PRIVATE KEY|ghp_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|eyJ[A-Za-z0-9_-]{20,}\.)" | head -50
git status --short
```
Review every hit. `.env`, keystores (`*.jks`, `*.keystore`), `*.pem`, `service-account*.json` must be in `.gitignore`. Commit `.env.example` with fake values.

If a secret was committed: rotate it first (it is burned), then remove from history. Deleting the file is not enough.

Where secrets go: Cloudflare `wrangler secret`, GitHub Actions secrets (`gh secret set NAME`), Supabase dashboard. Never print a secret in logs or chat.

Quick review of any app: validate all input, parameterised queries, auth check on every server route, least-privilege tokens with expiry, HTTPS only, no debug endpoints in production, dependencies from official sources.

Public repos: assume everyone reads the whole git history.
