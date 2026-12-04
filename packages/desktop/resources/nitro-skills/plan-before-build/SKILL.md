---
name: plan-before-build
description: Use before starting any non-trivial feature, app or bug fix. Produces a short written plan, acceptance checks and a task list before touching code.
---

# Plan before build

1. Restate the goal in 2 lines. List what is out of scope.
2. Read the repo first: `ls`, README, AGENTS.md, package.json / pubspec.yaml, existing patterns. Never assume the stack.
3. Write `PLAN.md` (or reuse it) with: goal, steps (max 10), files to touch, risks, how to verify.
4. Define acceptance checks that a command can prove (build passes, test passes, curl returns 200). If a check cannot be run on this device, say so in the plan.
5. Ask the user only for decisions that cannot be inferred (keys, accounts, money). Otherwise pick a sensible default and note it.
6. Build in small steps. After each step run the check. Tick the step in PLAN.md.
7. Finish with: what works (proved), what is untested, what the user must do.

Rules: no scope creep, no new dependency without a reason, no rewrite when a patch works.
