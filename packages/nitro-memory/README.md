# @nitro/memory — permanent memory for Nitro Code

Slice 1 of the Nitro "remember everything" work. The job: a new session should know what happened in
the earlier ones, the way Instinct does, without sending your history anywhere and without ever
writing a credential to disk.

This package is the storage and recall core. It is deliberately free of UI, model calls and
provider SDKs, so it survives an upstream opencode rebase unchanged and can be tested on its own:

```
cd packages/nitro-memory && bun test
```

## What it does

- `buildRecord()` turns a finished session into one compact record: date, project, title, the asks,
  the files touched, the top tags. Every string passes through `redactSecrets()` first.
- `MemoryStore` keeps those records in `memory.jsonl` under the Nitro config dir, one line each,
  deduped by session id, capped at 8 MB / 2000 records with compaction.
- `selectRelevant()` ranks past records against a new prompt with a BM25-style score. It works on
  Arabic and English alike, needs no embeddings and no API key, and returns nothing rather than
  guessing when a query shares no real terms with the past.
- `renderMemoryBlock()` renders the recalled sessions as a bounded block (default 1200 chars) that
  a session-start hook can prepend to the system prompt.

## Safety

`redactSecrets()` removes private keys, OpenAI/OpenRouter/GitHub/AWS/Google/Slack tokens, JWTs,
bearer tokens, URL credentials and `password=...` assignments before anything is stored. A record is
only as good as what it refuses to keep, so the redaction runs on every message, not just on the
summary. Tests cover each shape.

## Next slices (not in this commit)

1. Wire it to the session lifecycle: build a record on session idle/exit, recall on the first prompt.
2. `nitro memory list | search | forget | stats` on the CLI.
3. Recalled-block budget tied to the model's context window.
