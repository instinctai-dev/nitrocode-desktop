---
name: cloudflare-pages-pwa
description: Use when building or deploying the Aqdi web app as an installable PWA on Cloudflare Pages with Supabase.
---

# Installable PWA on Cloudflare Pages

- Static build (Vite + React or similar) on Cloudflare Pages free tier; server logic in Pages Functions or Workers. Check current free limits before promising anything.
- PWA minimum: `manifest.webmanifest` with explicit `id`, `name`, `short_name`, `start_url`, `scope`, `display: standalone`, `dir: rtl`, `lang: ar`, 192/512 and maskable icons; HTTPS; a service worker. Verify installability in Chrome DevTools (Application > Manifest), not by assumption.
- Service worker: network-first for HTML and manifest, cache-first for hashed assets, never cache API or signing-page responses. Bump the cache name on release.
- The signing page must work for a signer with no account and a weak connection: small bundle, no heavy libraries.
- Env: Supabase URL and anon key are public; service role key only as a Pages secret. No secrets in the repo.
- Deploy on push to main through GitHub Actions or Pages' Git integration. Test on a preview URL first, then promote.
