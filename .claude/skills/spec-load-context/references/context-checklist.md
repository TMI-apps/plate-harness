# Context checklist

Read by [`spec-load-context`](../SKILL.md) § Steps, which is the procedure. This is what to read for each step and what the report holds. Discover; never assume a feature list or provider order from memory or another repo.

## What to read

| Step | Read |
|---|---|
| Structure | `git ls-files` (PowerShell: `git ls-files \| Select-Object -First 150`), `ARCHITECTURE.md`, `documentation/DOC_INDEX.md`, the folders under `src/features/`, the entry points `index.html`, `src/main.tsx`, `src/App.tsx` |
| Governance | `documentation/DOC_RULES_INDEX.md`, `architecture` and `file-placement` rules (validation uses `projectStructure.config.cjs`), `documentation/DOC_TESTING.md` when the task adds or changes tests |
| Boundaries | `package.json` (stack, scripts), `.dependency-cruiser.cjs` (forbidden imports) |
| Active state | `git log -n 10` with full messages (not `--oneline`), `git status -sb`, `src/config/git-workflow.json` **before** judging the branch (`git-workflow` rule § Mode-aware branch gate), `documentation/jobs/temp_job_*/` |
| Product | `documentation/DOC_APP_VISION.md`; if its status line is still `DRAFT`, say that product ambiguity should be settled by filling it (`loop-backlog` onboarding) before major product decisions |

## Output report

Short and scannable, only what the caller needs:

- **Project:** application type, primary libraries and version from `package.json`.
- **Architecture:** the features found under `src/features/`, the layering, the few `forbidden` rules that matter for the task.
- **Current state:** branch and working tree, recent commit themes, active laps.
- **Insights:** mismatches against the rules, missing docs, and laps with unresolved product ambiguity or an undocumented departure from common practice.

Paths in this file are checked by `pnpm validate:docs`; cite only paths that exist. A fork keeps this skill generic and lets the report reflect its own `src/features/`.
