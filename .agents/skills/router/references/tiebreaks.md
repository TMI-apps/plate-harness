# Router tiebreaks — ordering rules

On-demand companion to [`../SKILL.md`](../SKILL.md). Read when two or more skills outside the loop seem to apply. Loop stages need no tiebreak: [`loop-map.md`](loop-map.md) fixes their order. Choose by **primary outcome** (what must be true when done); each skill's § Not for names the neighbor to use instead. This file holds only what a single skill can't say: the order when several apply.

## Order when several apply

- **Research, then directions.** [`spec-research-problem`](../../spec-research-problem/SKILL.md) runs first and sets how deep every other look goes; [`spec-ideate-directions`](../../spec-ideate-directions/SKILL.md) starts only from its note. A plain defect skips directions: its fix is scoped as it stands, and [`spec-debug-runtime`](../../spec-debug-runtime/SKILL.md) proves the cause.
- **Internal layer before outside precedent.** [`spec-check-layer`](../../spec-check-layer/SKILL.md) runs first (a cheap one-beat check). If the structural fix changes UX or API contracts, the precedent review ([`loop-plan/references/review-precedent.md`](../../loop-plan/references/review-precedent.md)) runs before it is built.
- **Reuse, then API research, then precedent.** [`spec-reuse-package`](../../spec-reuse-package/SKILL.md) first (it may pick an SDK and make raw API work unnecessary). If a vendor API is still integrated → [`loop-plan/references/research-api.md`](../../loop-plan/references/research-api.md). Then the precedent review on the chosen approach. A new package is an owner stop (`agent-behavior` § When to ask).
- **Measure, then fix.** Browser-measured symptoms (Core Web Vitals, Lighthouse) go to the `web-perf` plugin skill first; the code-level fix is [`spec-optimize-performance`](../../spec-optimize-performance/SKILL.md).
- **Debug, then learn.** A proactive [`meta-learn-lessons`](../../meta-learn-lessons/SKILL.md) waits until [`spec-debug-runtime`](../../spec-debug-runtime/SKILL.md) has resolved the incident. A **manual** `/learn` runs in that turn, also on a still-red CI or incident message ([`lesson-procedure.md`](../../meta-learn-lessons/references/lesson-procedure.md) § When it runs).
- **New plan or existing scope.** A new plan or proposal gets the precedent review; an existing feature that is overbuilt or unlike other apps gets [`spec-simplify-flow`](../../spec-simplify-flow/SKILL.md), which reuses the precedent rubric and does not replace the plan's review.

## Meta skills

One file's wording → [`meta-grade-rule`](../../meta-grade-rule/SKILL.md). One skill → [`meta-write-skill`](../../meta-write-skill/SKILL.md). The harness as a whole (owners, conflicts, handoffs, context cost) → [`meta-audit-harness`](../../meta-audit-harness/SKILL.md). Outside content in `.agents/harness-inbox/` → [`meta-intake-harness`](../../meta-intake-harness/SKILL.md). A lesson from one session, and where it should live → `meta-learn-lessons`; a structural conflict it finds goes to the audit.

## Stack plugin skills

These are user-level or plugin skills ([`external-skills.md`](external-skills.md)); a fork's own vendor skill wins when it is more specific.

- **An unfamiliar vendor or API** → `research-api.md` (MCP first, contract before samples; principles in `.claude/rules/api-integration.md`). **A stack this repo already runs on** → its plugin skill, not the research path.
- **Supabase:** `supabase` for product workflows, Auth, RLS, CLI and migrations; `supabase-postgres-best-practices` for query plans, indexes and pooling.
- **Cloudflare:** `cloudflare` to pick the product; `wrangler` for CLI and deploy; `workers-best-practices` to review Worker code and config. `agents-sdk` for SDK usage inside an agent; `building-ai-agent-on-cloudflare` for a generated agent app; `building-mcp-server-on-cloudflare` to expose tools as a remote MCP server.
- **`canvas`** makes a standalone visual artifact; a lap's check summary is `loop-check`'s text.
