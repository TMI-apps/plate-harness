# Git Workflow

Branch strategy, pull requests, and production. Everything that differs by mode lives in **§ Mode behavior table** — other sections, skills, and docs point at its rows instead of restating them. This rule carries the Model C column. **When the mode is `model-a` or `model-b`, read `.agents/skills/loop-ship/references/modes-ab.md` before any git work:** its table has the same rows and replaces the column below.

**Mode config SSOT:** `src/config/git-workflow.json` (`mode`: `model-a` | `model-b` | `model-c`). Read it with `node scripts/validate-git-workflow.cjs --print-mode` or by opening the file. **Forbidden:** guessing the mode from the current branch name.

## Mode behavior table

| Behavior | `model-c` (default for new forks) |
|----------|-----------------------------------|
| **daily branch** | any non-`main` branch (incl. Claude Code worktree branches) |
| **branch gate** | stop on `main` (branch first); proceed anywhere else |
| **how work lands** | squash PR → `main`, opened the Claude Code default way (`gh pr create`, base = default branch) |
| **commit timing** | `loop-ship` commits on its own once `loop-check` passes (skill-loop D25) |
| **version source** | release-please release PR built from conventional PR titles; no per-PR bump |
| **CI watcher** | Claude Code desktop PR monitor / Auto-fix (no `gh run watch`); checks that never start are dispatched by hand (§ Guarding `main`) |
| **staging** | per-PR preview URL on a separate **staging Supabase project** (previews never touch production data; see `documentation/DOC_CLOUDFLARE_WORKERS.md` § Staging backend) |
| **Stop 2 surface** (owner test before production, skill-loop D47) | the PR preview, before merge |
| **production** | the owner's Pass at Stop 2 → `loop-ship` merges the PR (§ Guarding `main`; or the owner merges it); a lap with no owner test merges on green CI (`loop-verdict` step 0) |
| **"land on main / promote / release" means** | merge the PR — **never** dispatch promote |
| **`main` guard** | the agent (§ Guarding `main`); this repo also keeps its `main` ruleset (squash PR + required `test` and `pr-title`) as a second guard, never relied on and never relaxed |
| **`develop` guard** | none (`develop` does not exist) |
| **fork setup** | nothing required on GitHub (a `main` ruleset is optional); Cloudflare production branch `main` with previews on all branches; baseline release is automatic (`release-please.yml` `bootstrap` job) |

**Invariants in every mode:** agents never commit or push to `main` (a Claude Code hook enforces it); no force-push to `main` or `develop`; **under C, `main` changes only by merging a PR** (§ Guarding `main`).

## Mode-aware branch gate

Agents run this before editing app code (`src/**`, configs, migrations, etc.):

1. Read the mode (see top of this rule).
2. Check the current branch.
3. Apply the **branch gate** row of § Mode behavior table. If it says stop, switch branches (or wait for the user) before editing.
4. Branches the row does not name (A/B only): ask the user before proceeding.

Plans (`documentation/jobs/**/DEVELOPMENT_PLAN.md`) and rules (`.claude/rules/**`) remain editable on any branch per § Exceptions.

## Branch invariants

- **A/B:** `main` is always an ancestor of `develop`, and work lands on `develop` only. Invariants and forbidden moves: `.agents/skills/loop-ship/references/modes-ab.md` § Branch invariants (A/B).
- **C:** parallel worktree sessions are expected, one branch each.

## Guarding `main`

No GitHub setting is needed or handed to the owner (no-github-clicks D1); the agent is the guard. It merges a PR (C: into `main`; A: into `develop`) only through the merge API, and only when:

1. **Green head:** `test` (and `pr-title` where it ran) succeeded on the PR's current head SHA. If no check starts on it within minutes of the push (seen on forks), the agent dispatches `ci.yml` on the branch and judges that run.
2. **Title:** the agent checks the conventional title itself (a hand-dispatched `pr-title` has no title to check).
3. **Pass:** the owner's Pass is in, where the lap has an owner test (**production** row).

The merge is `merge_method=squash`, `commit_title` = PR title + ` (#N)`, `sha` = the head judged in 1; then the agent deletes the merged head branch. Commands and the title pattern: `.agents/skills/loop-ship/references/push-safety.md` § Merge. Accepted cost: GitHub does not block a red merge made outside the agent.

### Exceptions

#### Safe to Edit on Any Branch

These files may be edited on any branch after user confirmation:
- Documentation files (`documentation/**/*.md`), including plan files (`documentation/jobs/**/DEVELOPMENT_PLAN.md`)
- Cursor rules (`.claude/rules/**`)
- README files

Mechanism-rename reference updates do not need that confirmation. See `.claude/rules/agent-behavior.md` § Protected Files.

App code still follows § Mode-aware branch gate.

#### Emergency Main Branch Changes (Rare Exception)

Only when ALL of the following are true:
1. User explicitly states "emergency fix on main"
2. User confirms with "yes, proceed on main"
3. User acknowledges the risk

Then the agent prepares the change on a branch and hands the user the exact commands; **the user** commits and pushes on `main` themselves.

## Pull requests

Where PRs go: § Mode behavior table → **how work lands** (C: `main`, the Claude Code default way; A/B: `modes-ab.md`). Procedure — `gh` steps, PR body template, preview-URL lookup, merge: `.agents/skills/loop-ship/references/push-safety.md` § Pull request.

- **Title:** conventional `type: Subject` (all modes — under C, release-please reads it; the agent checks it before merging, § Guarding `main`).
- **Preview link (every PR):** the PR body carries a `## Preview` section with the live preview URL of the PR's branch, and the chat handoff gives it next to the PR link.
- **Who reads what:** the PR body is the record for agents and reviewers. The owner reads only the short chat handoff (`.agents/skills/loop-verdict/SKILL.md` § Output), or its card on the repo's owner board where artifacts exist, and tests the preview; never make them read the PR body to decide.
- **No `- [ ]` task lists in a PR body:** GitHub renders them as clickable boxes that read as a to-do for the owner, and nobody has to tick anything (merge-is-pass D6).

## Promote to production

**A/B only.** Trigger phrases ("promote to production", "land on main", "PR develop to main", "merge develop to main", "release to production") and the procedure: `.agents/skills/loop-ship/references/modes-ab.md` § Promote triggers. Never open a `develop` → `main` PR.

## Commit and Push Workflow

**Skill:** `.agents/skills/loop-ship/SKILL.md` (commit, push, PR, CI) — the owner's verdict is `.agents/skills/loop-verdict/SKILL.md`. Timing, landing, and CI follow-up per § Mode behavior table → **commit timing**, **how work lands**, **CI watcher**, **Stop 2 surface**.

One lap = one branch (worktree under Model C); every commit on it belongs to the lap.

---

## Related Rules

**When modifying this rule, check these rules for consistency:**

- `.claude/rules/workflow.md` — hub; code review and development process
- `.claude/rules/agent-behavior.md` — protected files, success reporting (verified vs unverified)
- `.agents/skills/loop-ship/references/modes-ab.md` — the A/B columns of § Mode behavior table

**Rules that reference this rule:** `cloud-functions` (branch model for Edge deploys), `testing` (release validation gate).
