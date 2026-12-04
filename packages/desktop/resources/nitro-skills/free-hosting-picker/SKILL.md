---
name: free-hosting-picker
description: Use when the user needs to host a site, API, bot, database or cron job for free. Picks the right free service and states its limits honestly.
---

# Free hosting picker

| Need | Pick | Limits to state |
|---|---|---|
| Static site / SPA / docs | GitHub Pages or Cloudflare Pages | public repo for Pages free, 1 GB size; build limits |
| API, webhook, bot | Cloudflare Workers | 100k req/day, 10 ms CPU |
| Cron / scheduled job | GitHub Actions or Workers cron | Actions minutes limited on private repos; schedules can drift |
| Database + auth + files | Supabase | 500 MB, pauses when idle |
| Key-value cache | Workers KV | 1k writes/day |
| Always-on server | Oracle Always Free VM | signup needs a card; capacity varies by region |
| Containers | Render free | sleeps after inactivity, slow cold start |
| APK distribution | GitHub Releases | 2 GB per file |
| Video processing | in-browser (ffmpeg.wasm) or GitHub Actions | no server CPU on free hosts |

Process: ask what must be always-on, how many users, how much data. Choose the simplest option that fits. Say what breaks when the limit is hit and what the paid next step costs. Never invent limits: check the provider's pricing page when unsure.
