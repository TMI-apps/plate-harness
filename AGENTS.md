# AGENTS.md

Project memory for coding agents (Cursor, Claude Code, Codex, and other AGENTS.md-aware tools).

## Project

**plate-harness** — Vite + React 19 + TypeScript + MUI + Supabase + TanStack Query harness (boilerplate + agent harness) with strict, enforced architecture.

- **Stack:** Vite 8, React 19, TypeScript 6 (strict), MUI 9, TanStack Query 5, Supabase 2, Airtable (optional module), React Router 7, Vitest 4, ESLint 10 + GTS + Prettier, Husky + lint-staged, dependency-cruiser. Pin versions in `package.json`.
- **Package manager:** `pnpm@9.15.4` (enforced via `packageManager` field — do **not** use npm or yarn).

## Workflow — agent skills

Project agent workflows live under **`.agents/skills/<name>/SKILL.md`** (SSOT; `.claude/skills/` is a generated mirror). **Registry:** `.agents/skills/router/references/catalog.md`. **Routing (read first for ambiguous work):** `.agents/skills/router/SKILL.md` + `router/references/loop-map.md`.

**Product context:** Fill `documentation/DOC_APP_VISION.md` (seeded onboarding task; gates in `.agents/skills/loop-backlog/references/onboarding.md`).

Layer model: `documentation/DOC_AGENT_WORKFLOW_LAYERS.md`. Decisions jobs made: `documentation/DOC_DECISION_LOG.md` (a record, not guidance).

**Package / pattern reuse:** `.agents/skills/spec-reuse-package/SKILL.md` (before custom generic subsystems).

**Harness maintenance:** Coherence audit and context-cost pruning → `.agents/skills/meta-audit-harness/SKILL.md`. External intake → drop in `.agents/harness-inbox/` then `.agents/skills/meta-intake-harness/SKILL.md`.

## Rules

**Bodies (SSOT):** `.claude/rules/<name>.md` — open the file for full guidance; do not treat this catalog as the rule text. A rule without frontmatter loads in every session; one with `paths:` loads when matching files are touched. `.cursor/rules/<name>.mdc` are generated from them for Cursor (`agent-sync.config.json`, pre-commit) — never edit those.

**Short "what for" (SSOT):** the catalog below. **Topic map + consistency matrix** (open when editing a rule): `documentation/DOC_RULES_INDEX.md`.

### Always loaded

| Path | Description |
|------|-------------|
| `.claude/rules/architecture.md` | Architectural patterns and structural organization standards |
| `.claude/rules/file-placement.md` | CRITICAL: Before creating any new file or folder, validate placement against projectStructure.config.cjs and architecture rules. Check structure whitelist, verify allowed file patterns, and suggest correct locations if invalid. Applies when user requests file/folder creation or assistant needs to create files. |
| `.claude/rules/code-style.md` | Global code style and formatting standards for all projects |
| `.claude/rules/workflow.md` | Development workflow hub — code review, dev process, deployment pointers |
| `.claude/rules/agent-behavior.md` | Agent decision protocol, success reporting, and protected-file consent |
| `.claude/rules/testing.md` | Testing standards, patterns, and quality requirements |
| `.claude/rules/debugging.md` | Debugging strategy, logging, issue analysis, and scientific method debugging |
| `.claude/rules/security.md` | Security best practices and vulnerability prevention |
| `.claude/rules/git-workflow.md` | Git branch models (Model A / B / C), PRs, and production promotion |

### Path-scoped (`paths:`)

| Path | Description | Paths |
|------|-------------|-------|
| `.claude/rules/database.md` | SQL migration best practices for the configured relational database (this fork: Supabase/PostgreSQL; not client queries or TanStack) | `**/migrations/**/*.sql` |
| `.claude/rules/cloud-functions.md` | When to use Edge Functions vs frontend, function organization, and architecture guidelines | `**/supabase/functions/**`, `cloud-functions/**` |
| `.claude/rules/project-specific.md` | Supabase Edge Function rate limiting (Postgres rate_limits). Not a home for other hosts. | `**/supabase/functions/**/*.ts` |
| `.claude/rules/api-integration.md` | Principles for researching an external API, vendor, or backend before writing integration code (MCP-first, doc-freshness, POC-before-code) | `**/services/**`, `**/lib/**`, `**/supabase/functions/**`, `cloud-functions/**` |

### On demand (doc)

| Path | Description |
|------|-------------|
| `documentation/DOC_WINDOWS_SHELL.md` | Windows shell rules (PowerShell + Git Bash) and local environment configuration — read before the first command in PowerShell or Git Bash |

## Defaults

- **Always read before edit.** Run `pnpm validate:structure` if creating new files in unfamiliar locations.
- **Git workflow mode:** Read `src/config/git-workflow.json`, then apply `.claude/rules/git-workflow.md` § Mode-aware branch gate. What each mode does: § Mode behavior table (Model C default; A/B selectable).
- **Name the mechanism before code.** Before adding or copying a function, hook, component, type, file, or feature folder — including a one-line edit — read `.claude/rules/code-style.md` § Naming and follow it.
- **Layer consistency before code.** A request to change existing behavior carries an assumption about how the system works (the user can't see the implementation): verify it before writing code (`.claude/rules/architecture.md` § Layer consistency → `.agents/skills/spec-check-layer/SKILL.md`).
- **Work through the loop.** Any repo change runs as a lap: `router` → `loop-backlog` → `loop-refine` → `loop-plan` → `loop-build` → `loop-check` → `loop-ship` → `loop-verdict` (`.agents/skills/router/references/loop-map.md`). The size estimate sets how much plan a lap needs.
- **Subagents read; threads write.** A subagent only reviews, verifies or researches, then reports back. It never edits files or makes product or design choices. Work that writes runs in the lap itself, or as its own lap in its own session with its own branch and PR (`loop-orchestrate`).
- **Lean output.** Don't restate skill content — point to the file and follow it.
