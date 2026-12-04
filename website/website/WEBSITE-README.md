# Nitro Code website

Next.js static export for nitro-code.web.app (Firebase Hosting).

- `npm install && npm run build` -> static site in `out/`
- `firebase deploy --only hosting` (firebase.json serves `out/`)
- Download links: edit `lib/releases.json` (tag + asset url per platform). Empty url shows "Coming soon".
- News: add entries to `lib/news.json` (EN + AR).
- install.sh: the install command is shown but marked not ready in releases.json until the script is hosted at /install.sh.
