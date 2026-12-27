# Architecture Standards

Most of this is enforced: dependency-cruiser (`pnpm arch:check` — layers, cycles, cross-feature internals, stack ports), `pnpm validate:structure` (folder/file whitelist in `projectStructure.config.cjs`), `pnpm validate:feature-size`, `pnpm validate:feature-docs`, and ESLint (`eslint.config.js`). This rule covers what the tools can't judge.

## Proactive design checks

Each check runs **before** the code or plan step it guards, without waiting for the user to ask.

### Pattern risk (industry precedent — plans and proposals)

When a design may diverge from common industry practice for the capability — at any size — review it against precedent with [`loop-plan/references/review-precedent.md`](../../.agents/skills/loop-plan/references/review-precedent.md) (rubric: [`precedent-rubric.md`](../../.agents/skills/loop-plan/references/precedent-rubric.md); the agent picks the relevant aspects). This rule is the trigger; `loop-plan` and `loop-check` call it when it fires (skill-loop D56). Codebase convention alone does not justify divergence. Plans with material behavioral design fill **Pattern & precedent** (`.agents/skills/loop-plan/references/plan-template.md`); the size-M plan review has the same lens. Not for internal workaround shapes (§ Layer consistency) or package reuse (§ Don't reinvent the wheel).

### Don't reinvent the wheel (package / pattern reuse)

Before the first line of custom code for a generic subsystem (auth, webhooks, parsers, queues, rate limits, protocol clients, complex UI widgets, …), or before a plan locks a from-scratch approach, run [`.agents/skills/spec-reuse-package/SKILL.md`](../../.agents/skills/spec-reuse-package/SKILL.md). Skip for small, bespoke business logic. It recommends only: record the result in the plan (Conflict & compliance); do not install packages from it.

### Performance cost risk (heavy DB / UI operations)

When a step is a heavy operation (per-row or unbounded queries, round-trips in a loop, large lists, heavy renders, main-thread blocking, oversized bundles): estimate the cost, design the cheaper option first (prefer the reductive one, `.claude/rules/debugging.md` § Reductive Strategy), implement it, and record the trade-off in the plan or PR summary. Do not ship the expensive path silently. Ask only when the choice falls on `.claude/rules/agent-behavior.md` § When to ask (for example, paid usage or a data or irreversible change).

Tools: CWV symptoms → `web-perf` plugin skill; structural and stack-native fixes → `.agents/skills/spec-optimize-performance/SKILL.md`; indexes → `.claude/rules/database.md`.

### Layer consistency (workaround guard)

**Core reflex:** every request carries the user's assumption about how the system works — they can't see the implementation, so verify it before acting.

**Proactively** on any request to change existing behavior ("add a color to the gradient", "just add a field/button/flag"), minimizer/exception language, a first-of-a-kind instance without a category, or behavior-by-analogy. **Reactively** when the diff takes a workaround shape (special-case flag, parallel path, symptom tuning, disconnected patch, instance-encoded naming, growing scope, "for now" comment).

Run [`.agents/skills/spec-check-layer/SKILL.md`](../../.agents/skills/spec-check-layer/SKILL.md) (shapes: [`references/workaround-shapes.md`](../../.agents/skills/spec-check-layer/references/workaround-shapes.md)) before writing the workaround. New or copied identifiers always follow `.claude/rules/code-style.md` § Naming — the one-off skip does not suppress it. For other shapes apply the severity filter; when one clears it, put the structural fix into the brief or plan without asking. Post the **WARNING, WORKAROUND** block and stop for the owner only when that fix would push the lap above size M (stop list: patch on top, `agent-behavior` § When to ask; debt-triggers D4). The signals that start this work during ordinary laps: [`loop-plan/references/debt-signals.md`](../../.agents/skills/loop-plan/references/debt-signals.md). When the precedent review also applies, run this first (`.agents/skills/router/references/tiebreaks.md`).

## Application code (`src/`)

Layer criteria, placement edge cases, feature granularity and budgets, and the TanStack mutation default live in `.claude/rules/app-code.md`. It loads when a file under `src/` is read or edited; read it before planning new `src/` files. Always true: imports go downward only (`pages → components → hooks → services → utils → types`, enforced by dependency-cruiser), and one feature is one bounded domain concept.

## Folder structure

Allowed paths: `projectStructure.config.cjs`; check a new one with `pnpm validate:structure`. Annotated tree for humans: `ARCHITECTURE.md` § Folder Structure. Neither tool says what a folder means:

- `components/common/` — presentation-only UI kit, no business logic, no feature imports.
- `features/<name>/` — one bounded domain concept (`app-code` rule § Feature granularity), `README.md` required.
- `shared/` — reused by 2+ features.
- `layouts/` — app shell; may compose features.

Backend: Supabase Edge Functions in `supabase/functions/<name>/index.ts` (shared code in `_shared/`); other runtimes in `cloud-functions/<service>/` (see `.claude/rules/cloud-functions.md`).

**Path aliases (SSOT):** `@/*` → `src/*` is the only alias (`tsconfig.app.json`). Mirror the filesystem (`@/shared/utils/<module>`, `@/features/<feature>/hooks/<hook>`). No `../` parent imports, no bare aliases like `@shared`.

## Changing architecture rules and configs

Violations mean the code is wrong, not the rule: fix the code. Never edit rules, `projectStructure.config.cjs`, `.dependency-cruiser.cjs`, or baselines to absorb a violation. If the user asks for a rule change, warn that it weakens consistency and enforcement across the app, proceed only once they confirm, and record why (protected-file consent: `.claude/rules/agent-behavior.md`).

Legitimate cross-layer exception (rare): regenerate the dependency-cruiser baseline (`pnpm arch:baseline` — protected, ask first) and justify it in the PR. Existing violations are ratcheted: baselines ignore known ones; new ones must be fixed.

## Architecture docs

`ARCHITECTURE.md` and `CHANGELOG.md` live in the repo root; update `ARCHITECTURE.md` after structural changes. Feature READMEs, deep docs and job folders: `.claude/rules/file-placement.md` § Documentation placement.
