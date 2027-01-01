# Which upstream line Nitro Code follows

Nitro Code tracks **opencode 2.5.x** (anomalyco/opencode). That is the official line for now.

- **Why 2.5.x:** from v2.6.0 upstream replaced the TypeScript desktop app (`packages/app`, `packages/desktop/src`)
  with a Rust rewrite (`packages/desktop/crates`, `packages/desktop/apps`). The Nitro layer — brand, Arabic RTL,
  the editor screen, the desktop memory wiring — is written against the TypeScript app. v2.5.1 is the last release
  the layer fits, so a sync stays a merge instead of a rebuild.
- **Syncing:** import the upstream tree, merge the layer onto it, resolve the conflicts, run CI. `NITRO.md` records
  the upstream base commit.
- **v2.6+ is a separate future project:** moving there means re-implementing the layer on the new Rust app. It is
  deliberately not part of the current work.
