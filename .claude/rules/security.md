# Security Standards

## Database verification

Never assume tables, columns, types, or constraints from memory — verify before writing a query or migration.

1. **MCP first:** if an MCP server for the database is available and a tool call succeeds, list the tables and schema with it (general principle: `.claude/rules/api-integration.md`).
2. **Fallback:** if no server matches, or it is unusable (`needsAuth`, `error`, `loading`, or a call fails after one retry — `.agents/skills/loop-plan/references/research-api.md`), read the migration last applied to the **target environment** (`supabase/migrations/`) or a schema export. Don't assume the newest migration file matches production when they may differ. Never skip verification.

RLS policy syntax and performance (Supabase/Postgres): `.claude/rules/database.md` § RLS policy performance.

## Authorization

- New user-facing tables get RLS enabled with a policy per operation the app needs (`.claude/rules/database.md`).

## Secrets

- `VITE_*` variables are compiled into the browser bundle: only publishable values (Supabase URL and publishable/anon key). Server secrets live in Supabase Edge Function secrets or Cloudflare settings — catalog: `documentation/DOC_WINDOWS_SHELL.md` § Environment variables.
