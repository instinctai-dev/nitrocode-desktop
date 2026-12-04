# Nitro Code

Nitro Code is [opencode](https://github.com/anomalyco/opencode) desktop with a thin brand layer: Arabic (RTL) by default, Nitro name and icon, no self-update from opencode.ai.

- Upstream base: anomalyco/opencode `dev` at a0a2acde (v2.4.4, Dec 4 2026), MIT license kept in `LICENSE`.
- The brand layer is the second commit of this repo (`git show HEAD~0` on the branding commit): keep it small so upstream syncs stay easy.
- Build: Actions tab, `nitro-build`, Run workflow. Produces `nitro-code-win-x64.exe` (unsigned).
