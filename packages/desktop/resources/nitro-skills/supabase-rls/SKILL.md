---
name: supabase-rls
description: Use when adding Supabase (Postgres, Auth, Storage) to an app: schema, Row Level Security policies, keys, client setup and a leak check.
---

# Supabase with RLS

Keys: the `anon` key may be in client code only if RLS is on for every table. The `service_role` key bypasses RLS: server side only, never in an app, repo or browser.

Steps:
1. Write schema as SQL migrations in `supabase/migrations/` (or `schema.sql`).
2. For every table: `alter table t enable row level security;` then explicit policies, e.g.
   `create policy "own rows" on t for all using (auth.uid() = user_id) with check (auth.uid() = user_id);`
3. Public read tables: a `select` policy only. Writes go through authenticated policies or a Worker/Edge Function.
4. Storage buckets: private by default, policies on `storage.objects`.
5. Client: `supabase_flutter` or `@supabase/supabase-js` with URL + anon key from config (`--dart-define` or env), not hardcoded in a public repo if avoidable.
6. Leak check as an anonymous user: query each table with the anon key and confirm you get only what should be public (`curl "$URL/rest/v1/table?select=*" -H "apikey: $ANON" -H "Authorization: Bearer $ANON"`).
7. Free tier: 500 MB DB, 1 GB storage, projects pause after 1 week of inactivity. Mention this to the user.

Never put a DB password in git. Use the pooler connection string only from CI secrets.
