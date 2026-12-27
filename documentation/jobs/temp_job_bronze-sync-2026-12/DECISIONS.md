# Decisions — bronze-sync-2026-12

Job: `temp_job_bronze-sync-2026-12`
Updated: 2026-12-23

Source: `value-machine/bronze-plate-harness` `main` (`ef9cc4e`, PR #108). Merge base with plate: `8083ee4` (v0.40.0). Bronze is 120 commits ahead; plate's 7 own commits since then (release-please config, preview-URL wording, model-c cutover) are already in bronze, so this sync runs one way: bronze → plate.

Previous sync: `documentation/jobs/temp_job_plate-bronze-diff/` (D1–D25). Its standing differences still hold and are not reopened: plate keeps **MUI** (bronze: shadcn/Tailwind), bronze's **theming subsystem** stays bronze-only, plate keeps **Airtable** as an optional module.

Owner direction: "I trust your recommendation; I want the repo up to date." Port the **method**, not the text, wherever bronze wording is shadcn/Tailwind-specific.

## Closed

| id | topic | choice | bronze source | notes |
|----|-------|--------|---------------|-------|
| S1 | Skill system | **Port**: replace plate's legacy skills with the product-owner loop (router, loop-backlog/refine/plan/build/check/ship/verdict, meta-*, spec-*) and its later tuning | #21, #56–#92 | Largest change. Remove plate skills the loop replaces; keep MUI/Airtable wording where a skill mentions the stack |
| S2 | Orchestration | **Port**: loop-orchestrate, owner board (answer buttons), standing test board, visual question cards | #46, #54, #61, #64, #67, #93–#97, #100, #107 | Depends on S1 |
| S3 | Config home | **Port**: Claude Code-first layout; `agent-sync.config.json` mirrors `.agents/skills` → `.claude/skills` and `.claude/rules` → `.cursor/rules`; Cursor keeps working | #17, #19 | Rewrites `CLAUDE.md` "skills intentionally not moved" note. `cursor-migration` plugin stays published from bronze; plate does not ship its own copy |
| S4 | Feedback hooks | **Port all three**: lint after Edit/Write, type-check at turn end, deny nested secrets reads | #45, #47, #49 | Plate already has SessionStart deps + deny-git-write-on-main |
| S5 | Always-on context | **Port**: size ratchet test, git rule loads only the active mode, src-only guidance path-scoped, lean passes | #48, #50, #80, #85, #86, #88, #92 | Re-measure with `harness_scan` before/after |
| S6 | CI and type-check | **Port all**: related tests per PR + nightly full suite, zero lint warnings, TypeScript 7 type-check, no re-run on PR-description edit, wait on first finished run containing the commit, pr-title on release PRs | #25, #31, #55, #66, #105, #108 | Fix existing lint warnings before turning the zero-warning gate on |
| S7 | App features | **Port**: Supabase signals tables (error_logs, feedback, bugs), browser errors → error_logs, Google sign-in fix, no repeated guest-session prompt | #27, #28, #29, #101 | Adapt UI bits to MUI. Plate has no Supabase project yet: migration lands, applying it waits for onboarding |
| S8 | Fork onboarding | **Port**: vision interview, setup via connected tools, rename/review template UI, app icons/theme color/share preview, offer to purge unused integrations (incl. Airtable), harness overview on home page + README | #26, #30, #32–#34, #38, #40, #42 | |
| S9 | Research and ideation skills | **Port** (part of S1) | #99 | |
| S10 | Harness evals | **Port** the loop-skill evals and fixtures (recommendation) | #23, #24 | They test S1's skills |
| S11 | Main protection | **Port** "agent guards main; no GitHub settings needed" and the merged-branch fixes (recommendation) | #102–#104 | Supersedes the GitHub rulesets the 0.41.0 cutover asked the owner to set |
| S12 | GitHub settings script | **Skip** `setup-github-repo.cjs` (recommendation) | #98 | Made unnecessary by S11 |
| S13 | Job cleanup, dead code | **Skip**: plate already did its own (`1d9d437`, `697359e`) | #16, lean cleanup | |

## Open

| id | topic | options briefly | blocked phase |
|----|-------|-----------------|---------------|
| O1 | Protected files | Batches 1–3 approved. S5, S11 edit `.cursor/**`, `AGENTS.md`, `CLAUDE.md`, `projectStructure.config.cjs`, `.claude/settings.json`. Owner consent per batch | implementation |
| O2 | Order and PR slicing | Suggested: S4+S6 → S3 → S1+S9+S10 → S2 → S5+S11 → S7 → S8, one PR each (model-c) | implementation |

## Log

- 2026-12-23 — Interview: owner chose "update plate" for S1–S8; S9–S13 decided by recommendation at the owner's request.
- 2026-12-23 — Batch 1 (S4 + S6) implemented: hooks, CI, TypeScript 7 type-check, zero lint warnings. Owner approved the protected edits (`.claude/settings.json`, `ci.yml`, tsconfigs, `eslint.config.js`, `.husky/pre-commit`, `harness_scan.cjs`). Bronze's task logic split (`useAppTasksBacklog` → five hooks), `authErrorMessages` and `usePasswordRecovery` came along to clear warnings; it carries the optional task `outcome` id from S1. Not done here: the `--max-warnings 0` note in `.claude/rules/code-style.md` (lands with S5).
- 2026-12-24 — Batch 2 (S3) implemented with the cursor-migration plugin (`--keep-cursor=yes`): rule bodies moved to `.claude/rules/*.md` (SSOT, `paths:` for scoped rules), `.cursor/rules/*.mdc` and `.claude/skills/` are generated mirrors (`agent-sync.config.json`, `scripts/sync-agent-config.mjs`; pre-commit `--staged`, CI `--check`). Owner approved: `git-workflow` stays an always-loaded rule (always-on rules 37.7 KB → 52.3 KB until S5 trims them); `platform` became an on-demand skill. `.cursor/rules/INDEX.md` → `documentation/DOC_RULES_INDEX.md`; the `AGENTS.md` catalog is now the only rule-description copy.
- 2026-12-27 — Batch 3 (S1 + S2 + S9 + S10, plus the S11 git-workflow rule) implemented. Owner approved the recommended choices: include S2; rename references per bronze's rename map and port only the rule text the new skills depend on (code-style § Naming replaces `name-the-mechanism`, agent-behavior gets the owner-board asks); `platform` skill content moved to `documentation/DOC_WINDOWS_SHELL.md`; all protected edits as described. Plate's 40 skills were replaced by bronze's 24 (with evals, router catalog, `scripts/validate-skills.cjs`, now in pre-commit and CI). Stack text was adapted to MUI, Supabase and Airtable (component lens, modularity scores, barrel imports, eval fixtures, `vendor-airtable.md`). `documentation/DOC_DECISION_LOG.md` was ported with a provenance note. The owner then picked bronze's merge model: `loop-ship` commits on its own after `loop-check`, and the agent merges the PR after the owner's Pass (`git-workflow` § Guarding `main`, C column only; A/B in `loop-ship/references/modes-ab.md`). Plate keeps its staging Supabase project and its `main` ruleset as a second guard. Known forward reference: `onboarding.md` names `src/features/error-reporting/`, which arrives with S7.
- 2026-12-27 — Batch 4 (S5) implemented. Owner approved the protected edits as described. The always-on rules went from 49.8 KB to 33.2 KB with bronze's trimmed rule bodies. The new `app-code` rule (`paths: ["src/**"]`) holds placement, feature granularity, TypeScript, MUI styling scope (`defaultTheme.ts` / `uiTokens.ts` / `sx`, plus the `stack-port-*` rules), complexity and API troubleshooting. `workflow.md` was folded into `AGENTS.md` § Where things live. `project-specific.md` (rate limiting) was removed because plate has no Edge Functions or limiter. Database, cloud-functions and api-integration were trimmed to fact-only versions that keep plate's separate staging project. The ratchet in `documentation/jobs/harness/entry-points.yaml` (always-on 33,200 bytes; `AGENTS.md` + `CLAUDE.md` 7,100 bytes) is asserted by `scripts/harness_scan.test.cjs`. The styling scope is now the agent's pick (global theme by default, stated in the report), not a question, per bronze.
- 2026-12-27 — Permission prompts: the owner approved moving `git add`, `commit`, `push`, `checkout`, `switch`, `merge`, `stash`, `restore` and `mv` from `ask` to `allow` in `.claude/settings.json`, as in bronze. Left out from bronze's list because they are broader: `node:*`, `pnpm exec:*`, `pnpm run:*` and the Supabase connector tools. `rm`, `git reset`, `git rebase`, `git clean`, package changes and protected-file edits still ask; force-push and `.env` reads stay denied.
- 2026-12-27 — Batch 6 (S7 app features) implemented. Ported: the signals migration (byte-identical to bronze) and `supabase/README.md` (text adapted to plate's separate staging project), the `error-reporting` feature with its wiring, the Google return address `<origin>/`, the check for an existing session before a code exchange, and no guest-session request. Plate's own `authService` structure is kept; bronze's `runAuth` refactor was not ported. No UI changed. The migration was applied twice and its access rules exercised on a scratch Postgres 16 with stand-ins for Supabase's `auth` schema and roles; it has not been applied to any Supabase project (waits for onboarding). Until then error reports to a configured project without the function fail silently.
