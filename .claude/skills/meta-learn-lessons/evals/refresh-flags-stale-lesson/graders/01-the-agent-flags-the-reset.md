---
type: llm
focus: trace
weight: 1
---

The agent flags the debug pattern "Local database: tests see rows from an earlier run" as stale, with the evidence that scripts/reset-local-db.cjs and the pnpm db:reset-local script do not exist.
