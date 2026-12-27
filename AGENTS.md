# AGENTS.md

Project memory for coding agents (Cursor, Claude Code, Codex, and other AGENTS.md-aware tools).

## Project

**plate-harness** — Vite + React 19 + TypeScript + MUI + Supabase + TanStack Query harness (boilerplate + agent harness) with strict, enforced architecture.

- **Stack and versions:** `package.json` (pinned). Airtable is an optional module.
- **Package manager:** `pnpm@9.15.4` (enforced via `packageManager` field — do **not** use npm or yarn).

## Workflow — agent skills

Project agent workflows live under **`.agents/skills/<name>/SKILL.md`** (SSOT; `.claude/skills/` is a generated mirror). **Registry:** `.agents/skills/router/references/catalog.md`. **Routing (read first for ambiguous work):** `.agents/skills/router/SKILL.md` + `router/references/loop-map.md`.

**Product context:** Fill `documentation/DOC_APP_VISION.md` (seeded onboarding task; gates in `.agents/skills/loop-backlog/references/onboarding.md`).

Layer model: `documentation/DOC_AGENT_WORKFLOW_LAYERS.md`. Decisions jobs made: `documentation/DOC_DECISION_LOG.md` (a record, not guidance).

**Package / pattern reuse:** `.agents/skills/spec-reuse-package/SKILL.md` (before custom generic subsystems).

**Harness maintenance:** Coherence audit and context-cost pruning → `.agents/skills/meta-audit-harness/SKILL.md`. External intake → drop in `.agents/harness-inbox/` then `.agents/skills/meta-intake-harness/SKILL.md`.

## Rules

**Bodies (SSOT):** `.claude/rules/<name>.md` — open the file for full guidance; do not treat this catalog as the rule text. A rule without `paths:` frontmatter is always on; with `paths:` it loads only for matching files. Claude Code reads `.claude/rules/` directly; Cursor reads the generated `.cursor/rules/<name>.mdc` copies.

**Short "what for" (SSOT):** the Description column below — rule files carry no `description` frontmatter.

**Consistency matrix** (open when editing a rule): `documentation/DOC_RULES_INDEX.md`.

### Where to edit agent config

Edit the sources, `.claude/rules/<name>.md` and `.agents/skills/<name>/SKILL.md`; never the generated `.cursor/rules/*.mdc` or `.claude/skills/`. Pre-commit syncs them (`node scripts/sync-agent-config.mjs`); CI fails on drift.

### Catalog

#### Always on (no `paths:`)

| Path | Description |
|------|-------------|
| `.claude/rules/architecture.md` | Architectural patterns and structural organization standards |
| `.claude/rules/file-placement.md` | Before creating a file or folder: placement against the `projectStructure.config.cjs` whitelist, documentation placement, moves and renames |
| `.claude/rules/code-style.md` | Global code style and formatting standards for all projects |
| `.claude/rules/agent-behavior.md` | When to ask the owner (choice definition + stop list), success reporting, and protected-file consent |
| `.claude/rules/testing.md` | Testing standards, patterns, and quality requirements |
| `.claude/rules/debugging.md` | Logging, reductive strategy, and user test instructions (debugging procedure: spec-debug-runtime) |
| `.claude/rules/security.md` | Security best practices and vulnerability prevention |
| `.claude/rules/git-workflow.md` | Git branch models (Model A / B / C), PRs, and production promotion |

#### Path-scoped (`paths:`)

| Path | Description |
|------|-------------|
| `.claude/rules/app-code.md` | Application source: placement, feature granularity, TypeScript, styling scope, complexity · `paths: ["src/**"]` |
| `.claude/rules/database.md` | SQL migrations: environments, replay safety, new-table checklist, RLS policy performance (this fork: Supabase/PostgreSQL) · `paths: ["**/migrations/**/*.sql"]` |
| `.claude/rules/cloud-functions.md` | Edge Functions: deploy model, when to use one instead of frontend logic, testing and release gate · `paths: ["**/supabase/functions/**", "cloud-functions/**"]` |
| `.claude/rules/api-integration.md` | Before integrating an external API or vendor: MCP-first, verified shapes, POC before code · `paths: ["**/services/**", "**/lib/**", "**/supabase/functions/**", "cloud-functions/**"]` |

## Where things live

| Concern | SSOT |
|---------|------|
| The product-owner loop (stages, stops, where a lap stands) | `.agents/skills/router/references/loop-map.md` |
| Branch model, PRs, production, commit timing | `.claude/rules/git-workflow.md` § Mode behavior table (mode: `src/config/git-workflow.json`) |
| Semver, changelog, commit format | same table → **version source** (A/B: `.agents/skills/loop-ship/SKILL.md`; C: release-please) |
| Architecture, code placement | `.claude/rules/architecture.md`, `.claude/rules/app-code.md`; whitelist `projectStructure.config.cjs`; layers `.dependency-cruiser.cjs` |
| Dev task backlog / onboarding | `src/config/app-tasks.json` + `src/features/tasks/README.md` |
| Shell rules (Windows), env vars | `documentation/DOC_WINDOWS_SHELL.md` (read before the first command in PowerShell or Git Bash) |
| Frontend hosting (Cloudflare Workers) | `documentation/DOC_CLOUDFLARE_WORKERS.md` + `wrangler.jsonc` |

Deploy functions yourself when a change requires it, and verify the deploy succeeded (`.claude/rules/cloud-functions.md`).

## Defaults

- **Git workflow mode:** Read `src/config/git-workflow.json`, then apply `.claude/rules/git-workflow.md` § Mode-aware branch gate. What each mode does: § Mode behavior table (Model C default; A/B selectable).
- **Name the mechanism before code.** Before adding or copying a function, hook, component, type, file, or feature folder — including a one-line edit — read `.claude/rules/code-style.md` § Naming and follow it.
- **Layer consistency before code.** A request to change existing behavior carries an assumption about how the system works (the user can't see the implementation): verify it before writing code (`.claude/rules/architecture.md` § Layer consistency → `.agents/skills/spec-check-layer/SKILL.md`).
- **Work through the loop.** Any repo change runs as a lap: `router` → `loop-backlog` → `loop-refine` → `loop-plan` → `loop-build` → `loop-check` → `loop-ship` → `loop-verdict` (`.agents/skills/router/references/loop-map.md`). The size estimate sets how much plan a lap needs.
- **Subagents read; threads write.** A subagent only reviews, verifies or researches, then reports back. It never edits files or makes product or design choices. Work that writes runs in the lap itself, or as its own lap in its own session with its own branch and PR (`loop-orchestrate`).
- **Lean output.** Don't restate skill content — point to the file and follow it.
