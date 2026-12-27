# Agent workflow layers (plate-harness)

How **skills**, **rules**, **documentation**, and **scripts/hooks** fit together. Use this when adding or changing agent guidance so the layers stay aligned.

## Layers

| Layer | Location | Purpose |
|-------|----------|---------|
| **Rule** | `.claude/rules/<category>.md` | Always-on coding fundamentals and corrections, plus the triggers for guards. Links to skills; never holds a process |
| **Loop skill** | `.agents/skills/router/` + `.agents/skills/loop-*/SKILL.md` | The product-owner loop: one stage each (SSOT for *how*) |
| **Specialist** | `.agents/skills/spec-*/SKILL.md` | Called by two or more loop stages when a condition fires; the owner may also call one directly |
| **Meta skill** | `.agents/skills/meta-*/SKILL.md` | Harness maintenance, outside the loop; called directly |
| **Human doc** | `documentation/DOC_*.md` | Product and process narrative for people and agents |
| **Enforcement** | `.husky/*`, `scripts/*`, `.github/workflows/*` | Machine checks; shared helpers in `scripts/*.cjs` |

**Registry:** [`.agents/skills/router/references/catalog.md`](../.agents/skills/router/references/catalog.md) — the admission check (`pnpm validate:skills`) rejects a skill folder that isn't listed or doesn't follow [`meta-write-skill/references/skill-template.md`](../.agents/skills/meta-write-skill/references/skill-template.md). **Routing:** [`router`](../.agents/skills/router/SKILL.md) + [`router/references/loop-map.md`](../.agents/skills/router/references/loop-map.md).

**Claude Code discovery:** `.claude/skills/` is a generated mirror of `.agents/skills/` and `.cursor/rules/*.mdc` is a generated mirror of `.claude/rules/` (`scripts/sync-agent-config.mjs`, `agent-sync.config.json`). Pre-commit refreshes them and CI fails on drift; edit the source only.

## The product-owner loop

```text
STOP 1  loop-backlog → loop-refine          (owner: pick / confirm the top task; answer scope gaps)
        loop-plan → loop-build → loop-check → loop-ship   (autonomous)
STOP 2  loop-verdict on the preview          (owner: Pass / Change / Drop; none with no owner test)
```

Between the stops the agent asks only per `.claude/rules/agent-behavior.md` § When to ask (the stop list). Full map, sizes and how a lap is located: [`loop-map.md`](../.agents/skills/router/references/loop-map.md).

## Proactive guards (rule-triggered)

Always-on rules fire the guards; the loop stages call the procedure when a rule fires (skill-loop D56).

| Guard | Trigger (rule) | Procedure |
|---|---|---|
| Naming / copy counts | `code-style` § Naming | The rule itself (F1–F6) |
| Layer consistency / workaround | `architecture` § Layer consistency | [`spec-check-layer`](../.agents/skills/spec-check-layer/SKILL.md) |
| Industry precedent | `architecture` § Pattern risk | [`loop-plan/references/review-precedent.md`](../.agents/skills/loop-plan/references/review-precedent.md) |
| Package / pattern reuse | `architecture` § Don't reinvent the wheel | [`spec-reuse-package`](../.agents/skills/spec-reuse-package/SKILL.md) |
| Heavy DB / UI operations | `architecture` § Performance cost risk | [`spec-optimize-performance`](../.agents/skills/spec-optimize-performance/SKILL.md) |
| External API research | `api-integration` rule | [`loop-plan/references/research-api.md`](../.agents/skills/loop-plan/references/research-api.md) |
| Foundation cleanup (deep modules, duplication, placement) | `loop-plan` § Steps 2 | [`loop-plan/references/deepen-modules.md`](../.agents/skills/loop-plan/references/deepen-modules.md) |

How deep any of these looks goes, and how deep a lap looks before its brief, has one home: [`spec-research-problem`](../.agents/skills/spec-research-problem/SKILL.md). Options for an open "how do we solve this" are devised in one place: [`spec-ideate-directions`](../.agents/skills/spec-ideate-directions/SKILL.md).

On-demand, outside the loop: should-we-align with industry practice, or simplify one flow → [`spec-simplify-flow`](../.agents/skills/spec-simplify-flow/SKILL.md).

## Where decisions live

- **Durable:** next to what they govern — the feature `README.md`, `documentation/DOC_APP_VISION.md`, or a rule (skill-loop D48). `loop-refine` reads them before asking anything; a changed decision line shows in the PR diff, and `loop-verdict` lists it for the owner.
- **Per lap:** `documentation/jobs/temp_job_<slug>/DECISIONS.md` on the lap's branch ([template](../.agents/skills/loop-refine/references/decisions-template.md)), folded into the durable homes by `loop-build` before merge.
- **Impl-time choices:** the plan's **Decisions made**.

## Cross-repo adoption guides

**Doc type:** adoption guide (`<SLUG>_ADOPTION_GUIDE.md`) — how to replicate a capability in other repos; not a session handoff.

| Item | Path |
|------|------|
| How to write a guide | `.agents/skills/meta-write-adoption-guide/SKILL.md` |
| Output folder | `documentation/handoffs/` |
| Template + voice rules | `.agents/skills/meta-write-adoption-guide/references/adoption-guide-template.md` |

Copy `meta-write-adoption-guide/` to other projects and adjust the output folder and repo name in its template's writer rules.

## Local git: commit → push (`loop-ship`)

| Step | Skill | Hook / script |
|------|-------|----------------|
| Commit | [`loop-ship`](../.agents/skills/loop-ship/SKILL.md) | `.husky/pre-commit` (skill admission check, `.claude/skills` mirror, light path + staged tests — see below) |
| Push + PR | [`loop-ship`](../.agents/skills/loop-ship/SKILL.md) | `.husky/pre-push` (no local tests; CI `test` job is the merge gate) |

**Pre-commit light path** (SSOT: [`scripts/change-classify.cjs`](../scripts/change-classify.cjs)):

| Staged paths | Kind | Runs | Skips |
|--------------|------|------|-------|
| Always | — | `lint-staged`, `validate:feature-docs:staged` | — |
| Docs-only (`.md`, `documentation/`, `.cursor/**`, `.agents/**`, changesets) | `docs` | `validate:docs` | tests, `type-check`, `validate:structure:staged`, `arch:check:staged` |
| SQL migrations / seed only | `migrations` | — | Same skips as docs (no `validate:docs`) |
| Tooling only (no app surface, no test-infra) | `no-src` | — | Same skips |
| App / test-infra surface | full | Staged tests, `type-check`, structure, feature-size, arch | — |

**Pre-commit test modes** (SSOT: [`scripts/test-staged.cjs`](../scripts/test-staged.cjs), classifier: `change-classify.cjs`):

| Mode | When | Runner |
|------|------|--------|
| skip (light) | docs / migrations / no app surface | none |
| related | 1–25 `src/**` source files, no triggers | `vitest related --run <paths>` |
| full | triggers, `src/shared/**`, test-infra, edge functions, >25 files, `PRECOMMIT_TEST_FULL=1` | `pnpm test:classify && pnpm test:run` |
| node-scripts-only | `scripts/**` only | `pnpm test:classify` |
| dry-run | `pnpm test:staged` | log only |
| live (no commit) | `pnpm test:staged:live` | same as hook |

**Merge safety:** Related or full pre-commit green is **not** merge-safe. Only the CI `test` job where work lands is authoritative (`.claude/rules/git-workflow.md` § Mode behavior table → **how work lands**: Model C the PR to `main`, on its head SHA, with the title checked, `.claude/rules/git-workflow.md` § Guarding `main`; Model A the PR to `develop`; Model B the `develop` push run).

**Worktree sessions (Model C):** the Claude Code SessionStart hook (`scripts/ensure-deps-installed.cjs`) installs dependencies in a new worktree so these hooks run there too. Archive a finished session in the desktop app (or turn on auto-archive after PR merge) to remove its worktree.

**Edit-time feedback (Claude Code hooks, `.claude/settings.json`):** before pre-commit, two hooks report errors while the agent works. PostToolUse on `Edit|Write|MultiEdit` runs `eslint --fix` on the edited `.ts`/`.tsx` file (Prettier via `prettier/prettier`) and returns the remaining errors and warnings, both of which fail `pnpm lint` ([`scripts/lint-edited-file.cjs`](../scripts/lint-edited-file.cjs), ~2–4 s per edit). Stop runs the `type-check` script when uncommitted TypeScript changed and keeps the turn going while it fails, once per failing tree ([`scripts/type-check-on-stop.cjs`](../scripts/type-check-on-stop.cjs), ~1 s with TypeScript 7, skipped when the tree is unchanged since the last pass). Tests stay with pre-commit and CI (a lap's acceptance test is red on purpose until the build ends). Files changed through Bash, merges or other tools are not seen by these hooks — `pnpm lint` before push and CI still cover them. Cursor has no equivalent wired up.

**Agent commands:** `pnpm test:staged` (preview after `git add`); `PRECOMMIT_TEST_FULL=1 pnpm test:staged` (force full preview); `pnpm test:classify && pnpm test:run` (full local run, more than CI runs on a PR).

**Rollback:** Revert hook commit and restore pre-push `test:run` if related spawn fails in the wild.

See `.claude/rules/git-workflow.md` § Mode-aware branch gate (`src/config/git-workflow.json`) and `.claude/rules/agent-behavior.md` for protected files.

### CI test scope

[`.github/workflows/ci.yml`](../.github/workflows/ci.yml) (owner decisions ci-cost D6, tooling-overhead D5 in `documentation/DOC_DECISION_LOG.md`; plate: `documentation/jobs/temp_job_bronze-sync-2026-12/DECISIONS.md` S6): PR and `develop` push runs always run `pnpm test:classify`, cold `pnpm type-check`, lint and build, but Vitest runs through the same classifier as pre-commit, on the files the branch changed (`node scripts/test-staged.cjs --base <ref>`). The table above applies, except that changed files with no related tests pass instead of falling back to the full suite. The full suite (`pnpm test:run`, plus every other step of the `test` job) runs nightly (03:17 UTC) on the default branch, on a manual **Run workflow**, and whenever the classifier says full. A failed nightly run opens an issue. Release PRs run only the version check. Editing a PR description does not re-run `test`. To wait for a commit's CI from a script: `pnpm ci:wait` ([`scripts/ci-wait.cjs`](../scripts/ci-wait.cjs)).

## Release and versioning

- Mode-aware changesets: `documentation/DOC_CHANGESETS.md` + conventional commits ([`loop-ship/references/commit-standards.md`](../.agents/skills/loop-ship/references/commit-standards.md)).
- Version source and production per model: `.claude/rules/git-workflow.md` § Mode behavior table → **version source**, **production**.

## When you change something

| You change… | Also update… |
|-------------|----------------|
| `src/config/git-workflow.json` / mode docs | `.claude/rules/git-workflow.md`, `loop-ship`, `loop-verdict`, `loop-backlog/references/onboarding.md`, `DOC_CONTRIBUTING`, `DOC_CLOUDFLARE_WORKERS` |
| `.husky/pre-commit` | `.claude/rules/git-workflow.md`, `.claude/rules/agent-behavior.md`, `loop-ship`, this doc if hook scope changes |
| `.husky/pre-push` | `.claude/rules/git-workflow.md`, `loop-ship/references/push-safety.md`, this doc if hook scope changes |
| `.claude/settings.json` `hooks` or a hook script in `scripts/` | this doc § Local git (edit-time feedback); `loop-ship/references/push-safety.md` step 6 when lint coverage changes |
| A loop stage (add, rename, reorder) | `router/references/loop-map.md`, `router/references/catalog.md`, the neighbor stages' Edges (Calls ⇄ Called by — `pnpm validate:skills`) |
| Any skill | `meta-write-skill/references/skill-template.md` structure + catalog row; `pnpm validate:skills` |
| The stop list / when to ask | `.claude/rules/agent-behavior.md` § When to ask; `loop-refine/references/asking.md` for *how* |
| A guard's trigger | the rule section in § Proactive guards above + the loop skills' `Calls` lines |
| New cross-repo adoption guide | `meta-write-adoption-guide` skill; file under `documentation/handoffs/*_ADOPTION_GUIDE.md` |

## Related

- Loop map: `.agents/skills/router/references/loop-map.md`
- Skill registry: `.agents/skills/router/references/catalog.md`
- Skill template: `.agents/skills/meta-write-skill/references/skill-template.md`
- Write adoption guides: `.agents/skills/meta-write-adoption-guide/SKILL.md`
- Skill loop provenance (ported from `bronze-plate-harness`, rename map): `documentation/jobs/temp_job_bronze-sync-2026-12/DECISIONS.md` S1
- Doc hub: `documentation/DOC_INDEX.md`
- Changesets: `documentation/DOC_CHANGESETS.md`
- App vision: `documentation/DOC_APP_VISION.md`
