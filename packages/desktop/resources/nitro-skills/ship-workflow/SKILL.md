---
name: ship-workflow
description: Use when finishing work and publishing it. Covers git hygiene, commit messages, CI check, release tagging and an honest final report.
---

# Ship workflow

Before pushing:
- `git status` and `git diff --stat`: only intended files.
- Run the secret scan from the `security-no-secrets` skill.
- Run the project checks (build, lint, tests). Do not push red.
- Make sure README says what it is, how to run it, how to deploy it, and known limits.

Commit style: small commits, imperative subject under 72 chars, e.g. `Add RTL timetable screen`.

Push: `git push -u origin main`. Then check CI: `gh run list -L 3` and `gh run watch`. If CI fails, read the log (`gh run view --log-failed`), fix, push again. Do not report success until CI is green.

Release: `git tag v0.1.0 && git push --tags` (or `gh release create v0.1.0 --generate-notes <artifact>`).

Final report (always): link to repo, link to live demo or artifact, what was tested and how, what was NOT tested, next steps. Never claim something works if you did not run it.
