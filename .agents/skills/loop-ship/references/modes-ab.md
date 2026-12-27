# Models A and B — mode table, branch detail, promote

Read this file only when `src/config/git-workflow.json` says `model-a` or `model-b`. It holds everything that applies to those modes only; under `model-c` nothing here applies and promote is never dispatched. The `git-workflow` rule keeps the Model C column, the invariants for every mode and the pointers here. Used by [`loop-ship`](../SKILL.md) and [`loop-verdict`](../../loop-verdict/SKILL.md).

## Mode behavior table (A/B)

Same rows as the `git-workflow` rule § Mode behavior table; under A/B these cells replace its Model C column.

| Behavior | `model-a` | `model-b` |
|----------|-----------|-----------|
| **daily branch** | `feature/*` / `fix/*` off `develop` | `develop` |
| **branch gate** | stop on `main` and `develop` (create a feature branch); proceed on `feature/*` / `fix/*` | stop on `main`; proceed on `develop`; stop on `feature/*` (switch to `develop`) |
| **how work lands** | squash PR → `develop` | direct push → `develop` |
| **commit timing** | `loop-ship` commits on its own once `loop-check` passes (skill-loop D25) | same as A |
| **version source** | `loop-ship` bumps `package.json` + `CHANGELOG.md` per landing | same as A |
| **CI watcher** | babysit the PR checks | report the commit URL; after the push run `pnpm ci:wait <sha>` in the background: it waits for the first finished CI run on `develop` that contains your commit; a cancelled run is never a failure; on exit 1, read the commit list it prints to see whether your lap broke it before fixing; never `gh run watch` (ci-wait D1) |
| **staging** | `develop` stable preview (+ per-PR previews) | `develop` preview (may deploy before `test` is green) |
| **Stop 2 surface** (owner test before production, skill-loop D47) | the `develop` preview after the PR lands on `develop` | the `develop` preview |
| **production** | the owner's Pass at Stop 2 → `loop-ship` runs Promote to production (ff `main` ← `develop`) | same as A |
| **"land on main / promote / release" means** | run § Promote to production (A/B procedure) below | same as A |
| **`main` guard** | the agent (`git-workflow` rule § Guarding `main`, which also covers Model A's merge into `develop`); `main` moves only by promote. Optional ruleset: `deletion` + `non_fast_forward` only | same as A |
| **`develop` guard** | optional ruleset (nothing requires it): `pull_request` + required `test` + `non_fast_forward` + `deletion` | optional ruleset: no `pull_request`; required `test` + `non_fast_forward` + `deletion` (not a pre-land gate: a bad push can exist and deploy staging before CI finishes) |
| **fork setup** | create `develop` from `main`; § First promotion bootstrap below | same as A |

## Branch invariants (A/B)

- **A/B:** `main` is always an ancestor of `develop`. Integration commits land on `develop` only; never land the same change twice on parallel paths (e.g. squash PR on `main` while an equivalent commit is pushed to `develop`) — sibling SHAs break promote. **Forbidden:** squash PRs `develop` → `main`, routine `main` → `develop` back-merge as release hygiene (old broken model), app-code pushes to `main` other than the promote workflow. Per-model branch detail: `.agents/skills/loop-ship/references/push-safety.md` § Branch detail (A/B).

## Promote triggers

Under A/B, when the user says "promote to production", colloquial **"land on main"**, **"PR develop to main"**, **"merge develop to main"**, or **"release to production"**, **do not** open a `develop` → `main` PR. Run § Promote to production (A/B procedure) below: pre-promote check, `gh workflow run promote-to-production.yml`, ancestor-failure reconcile, first-promotion bootstrap, and the ruleset design it depends on (no PAT, no GitHub Actions bypass actor).

## Production landing (promote)

**Model A/B only.** Under Model C, "land on main / release" means the owner's Pass merges the PR (table → **"land on main / promote / release" means**) — never dispatch promote.

Run by `loop-verdict` on a **Pass** (Model A/B), or when the owner asks to land, promote or release:

1. **Do not** `git push origin main`, open a `develop` → `main` PR, or squash-merge.
2. Run **pre-promote check** and, if needed, **ancestor failure reconcile** — § Promote to production (A/B procedure).
3. `gh workflow run promote-to-production.yml`; report the run URL; do not `gh run watch`.

If promote already failed with `main is not an ancestor of develop`, reconcile on `develop` per that section before re-running the workflow.

## Pull request (Model A)

Policy: `git-workflow` rule § Pull requests. Preview link, PR body template and merge-blocked diagnosis: [`push-safety.md`](push-safety.md) § Pull request.

**Model A** (C opens the PR the Claude Code default way; B lands by direct push):

- Keep PRs focused and reasonably sized; include a clear description.
- **Always target `develop`.** Prefer `gh pr create --base develop --head <feature-branch>`. **Never** paste GitHub's bare `…/pull/new/<branch>` URL without an explicit `base=develop` — that UI defaults to `main` and risks a production-bound PR.
- **Create with `gh` (required pattern):**
  1. Confirm branch is pushed: `git push -u origin HEAD` if needed.
  2. Create: `gh pr create --base develop --head <feature-branch> --title "<type>: <short title>" --body "<markdown>"`.
  3. Verify base: `gh pr view --json baseRefName,url` — **`baseRefName` must be `develop`**.
  4. On PowerShell, do **not** use bash `<<'EOF'` heredocs. Pass `--body` via a PowerShell here-string or a temp file. In Git Bash (Claude Code), a heredoc is fine.
  5. **Chat handoff (required):** in the same assistant message that reports the PR, include a **markdown link** whose label is the PR number (e.g. `#50`) and whose target is the PR `html_url` from `gh pr create` or `gh pr view --json number,url`. Example: `[#50](https://github.com/TMI-apps/plate-harness/pull/50)`.
- Wait for required `test` check before merge; keep branch up to date with `develop`.
- Squash merge for `feature/*` → `develop`; auto-delete head branches.
- If a `feature/*` PR shows `CONFLICTING`, merge latest `develop` into the feature branch, resolve, push.

## Branch detail (A/B)

Invariants and forbidden moves: § Branch invariants (A/B) above.

- **Model A:** short-lived `feature/*` / `fix/*` from latest `develop`, squash PR back to `develop` after `test` is green. Hotfixes: `feature/*` or `fix/*` off `develop` → merge → promote.
- **Model B:** `loop-ship` commits and pushes on `develop`; no daily PR. Prefer one active agent per checkout on `develop`; serialize concurrent sessions ([`concurrency.md`](concurrency.md)). Hotfix: fix on `develop`, then promote; a rare manual `fix/*` is a human exception.
- **Divergence prevention:** the old broken model used squash `develop` → `main` plus a mandatory `main` → `develop` back-merge. Production promotion is **fast-forward only** via `promote-to-production.yml`.

## Promote to production (A/B procedure)

**Workflow:** `.github/workflows/promote-to-production.yml` (`workflow_dispatch` only).

**Preconditions:**
- `main` is a strict ancestor of `develop`
- `develop` is ahead of `main`
- Latest commit on `develop` has green combined status (`test` CI)

**Pre-promote check (agent, before `workflow_dispatch`):**

1. `git fetch origin main develop`
2. `git merge-base --is-ancestor origin/main origin/develop` — must exit **0**. On PowerShell, verify `$LASTEXITCODE` after this command alone (`documentation/DOC_WINDOWS_SHELL.md` § Exit code handling); in Git Bash, check `$?`; do not trust a chained `echo` on the same line.
3. `origin/develop` must be **ahead** of `origin/main` (not equal).
4. Latest `develop` tip has green CI `test` (same bar as the workflow).

If step 2 fails, run § Ancestor failure before triggering promote. Then `gh workflow run promote-to-production.yml`, report the run URL, and stop. Do not `gh run watch`.

**Why no PAT or bypass actor is needed:** `main`'s ruleset only enforces `deletion` + `non_fast_forward`, so the workflow's built-in `GITHUB_TOKEN` can fast-forward. Daily integration + CI happen on `develop`.

**Ruleset design (do not regress):**
- Never add **GitHub Actions** to a ruleset bypass list for this pattern
- Never require `PROMOTE_GH_TOKEN` for fork onboarding
- `main` = `deletion` + `non_fast_forward` only; `develop` per § Mode behavior table (A/B)

**Failure modes:**
- `403` / PR required on `main` — first confirm the mode is A/B (under C the PR requirement is intended — stop and merge the PR instead). Under A/B, reduce `main` ruleset to `deletion` + `non_fast_forward`.
- `main is not an ancestor of develop` — § Ancestor failure (recurring when Model B work hits `main` via squash PR while `develop` has a parallel commit)
- Already same commit — nothing to promote

### Ancestor failure

Reconcile, then re-promote. Typical cause: the same logical change landed on **`main`** (squash PR with wrong base or accidental merge to `main`) and on **`develop`** (direct push or different SHA) after a shared parent — histories fork; promote cannot fast-forward.

1. Confirm: `git log --oneline --graph origin/main origin/develop -10` shows sibling commits after one parent.
2. On **`develop`**: `git checkout develop && git pull origin develop && git merge origin/main` (healing merge — **not** the forbidden routine back-merge loop).
3. Push `develop`; run `pnpm ci:wait <new tip sha>` and continue when it exits 0.
4. Re-run the pre-promote check; then `gh workflow run promote-to-production.yml`.

**Prevention:** Model B — no app PRs to `main`; no duplicate landing on `main` + `develop`. Model A — squash PRs target **`develop` only**; promote is the only path to `main`.

### First promotion bootstrap

One-time fork setup: § Mode behavior table (A/B) → **fork setup** (walked by `loop-backlog/references/onboarding.md` § Branch workflow gate).

- GitHub registers `workflow_dispatch` only after the workflow file exists on the default branch (`main`).
- After the first landing on `develop` that includes the workflow file, `main` must be fast-forwarded once. **The user runs this** (agents are blocked by the main write guard):

```bash
git fetch origin && git checkout main && git merge --ff-only origin/develop && git push origin main
```

- Use Promote thereafter.
