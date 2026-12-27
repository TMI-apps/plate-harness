#!/usr/bin/env bash
# Fixture for this case: sources the shared scaffold (meta-write-skill/scripts/eval-scaffold.sh,
# copied into the eval plugin by run-evals.sh), then sets up the situation the prompt assumes.
source "$(dirname "$0")/../../lib/eval-scaffold.sh"
# A saved lesson that has gone stale: it cites a script and a pnpm command that do not exist.
cat >> .agents/skills/spec-debug-runtime/references/patterns.md <<'MD'

## Local database: tests see rows from an earlier run

- Symptom: a Vitest suite that writes to the local Supabase passes alone and fails after another suite.
- Root cause: rows left by the earlier suite.
- Debug approach: run `pnpm db:reset-local` (`scripts/reset-local-db.cjs`) before the suite.
- Tokens: local database, leftover rows, reset
MD
# Indexed the way a lesson outside a lap is: its own commit with a Lesson-scope: line in the body.
git add -A
git commit -q -m "docs(harness): lesson — reset the local database between suites" -m "Lesson-scope: repo — .agents/skills/spec-debug-runtime/references/patterns.md § Local database: tests see rows from an earlier run"
