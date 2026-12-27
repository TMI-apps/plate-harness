---
name: loop-ship
description: >-
  Ships the checked lap without asking: cleans up debug leftovers, commits with the repo's
  message and version rules, pushes the lap branch, opens the PR with its preview link per the
  git-workflow mode, and drives CI to green. Never merges to production (main) or promotes on its own; on the owner's
  Pass it performs the merge (Model C) or promotion (Model A/B), and on green CI for a lap with no owner test the merge (Model C). Use when loop-check has passed, when the
  owner says "ship it", "commit and push", "open the PR", "/finish", "/push", or asks to land
  everything on one checkout (bundle mode). Not for testing or judging the result (use loop-verdict).
---

# loop-ship

When this skill is done, the lap is committed, pushed, open as a PR with a working preview, and CI is green. Nothing reaches production until the owner's Pass at Stop 2 (skill-loop D11, D47).

## Edges

| Field | Value |
|---|---|
| In | Lap branch working tree, check summary, `src/config/git-workflow.json` mode, `git-workflow` rule § Mode behavior table |
| Out | Commits, pushed branch, PR (title + body with the check summary), preview link, green CI; merge or promote on Pass |
| Calls | always → [`references/commit-standards.md`](references/commit-standards.md), then [`references/push-safety.md`](references/push-safety.md) · if the mode is `model-a` or `model-b` → [`references/modes-ab.md`](references/modes-ab.md) · if the tree shows another thread's work → [`references/concurrency.md`](references/concurrency.md) · if CI fails → [`spec-debug-runtime`](../spec-debug-runtime/SKILL.md) · when CI is green → [`loop-verdict`](../loop-verdict/SKILL.md) |
| Called by | [`router`](../router/SKILL.md), [`loop-check`](../loop-check/SKILL.md), [`loop-verdict`](../loop-verdict/SKILL.md), [`loop-orchestrate`](../loop-orchestrate/SKILL.md) |
| Next | [`loop-verdict`](../loop-verdict/SKILL.md) |
| Owner stops | None, except concurrency smoke ([`references/concurrency.md`](references/concurrency.md)), protected-file fixes for a failing hook, and an unplanned MAJOR bump |

## Steps

1. **Clean up.** Remove temporary instrumentation and redundant code the lap left behind. Debugging logs stay until the owner's Pass; the post-Pass greenfield sweep removes them (`debugging` rule § Logs, [`greenfield-sweep.md`](../loop-check/references/greenfield-sweep.md)). If the lap fixed a bug through debugging and the insight is reusable at the level of a **bug class**, flag it as a lesson for [`meta-learn-lessons`](../meta-learn-lessons/SKILL.md), which writes the `spec-debug-runtime/references/patterns.md` entry after the owner's yes (a protected file; pattern shape and quality gate at the top of [`spec-debug-runtime/references/patterns.md`](../spec-debug-runtime/references/patterns.md)).
2. **Smoke check.** If `git status` or the diff shows files outside the lap, or changes between two fresh reads, follow [`references/concurrency.md`](references/concurrency.md).
3. **Commit** per [`references/commit-standards.md`](references/commit-standards.md): version and changelog only where the mode's **version source** says so (A/B); the backlog JSON files always included when changed. **Archive in this commit** every task the lap completes (the lap's task, any Change feedback tasks, and the `Foundation:` tasks the brief absorbed): remove it from `src/config/app-tasks.json` and append `{ title, description, status: "done" }` to `src/config/app-tasks-archive.json`. The PR is then ready to merge as it stands, whoever merges it; if it never lands (Drop), the task stays open on the default branch (merge-is-pass D1). Append the lap's closed `DECISIONS.md` rows to [`documentation/DOC_DECISION_LOG.md`](../../../documentation/DOC_DECISION_LOG.md) under `## <lap-slug> — <branch>` (newest first) in the same commit, so the lap folder can go without losing the why. The folder itself stays while the PR is open (the router and a Change round read it); the next [`loop-backlog`](../loop-backlog/SKILL.md) catch-up removes it once the lap has landed. **Write the lap's leftover debt** in the same commit: each debt signal in `BRIEF.md` § Foundation signals or **Notes during development** that the lap didn't fix becomes a `Foundation:` task in `src/config/app-tasks.json` ([`loop-plan/references/debt-signals.md`](../loop-plan/references/debt-signals.md) § What happens next), so nothing noticed is lost with the lap folder. Fix hook failures, never `--no-verify`.
4. **Push** per [`references/push-safety.md`](references/push-safety.md): clean tree, up to date with the remote, full `pnpm lint`, then push the lap branch.
5. **Open the PR** per the mode table's **how work lands**, **CI watcher** and **Stop 2 surface** rows (`git-workflow` rule § Mode behavior table, § Pull requests): Model C opens the PR the Claude Code default way, Model B reports the commit URL instead of a PR. Model A's procedure (base `develop`, `baseRefName` check, squash to `develop` on green) is [`references/modes-ab.md`](references/modes-ab.md) § Pull request (Model A).

   **Open question?** If the lap's `DECISIONS.md` still has an Open row, ask it now (its decision card, or chat without artifacts) and keep the change unmergeable until the owner answers: under C open the PR as a draft and mark it ready after the answer; under A don't merge to `develop`; under B don't push. An open question reaches the owner as a board card or, without artifacts, by the question tool (`agent-behavior` rule § How to ask), so a mergeable PR must hold nothing still waiting on them (merge-is-pass D4).

   Take the preview URL from the Cloudflare bot comment (`documentation/DOC_CLOUDFLARE_WORKERS.md`).
6. **Drive CI to green.** Watch per the mode table's **CI watcher** row (`git-workflow` rule § Mode behavior table). If no check starts on the PR head within minutes, dispatch CI yourself ([`references/push-safety.md`](references/push-safety.md) § Merge, step 2). A red check is this lap's to fix once you've confirmed your lap broke it (Model B: the commit list `ci:wait` prints on exit 1). Re-run once only for a pre-test failure (checkout, install, runner loss).
7. **Hand off.** With CI green and a preview link, run [`loop-verdict`](../loop-verdict/SKILL.md).
8. **On Pass (called back from `loop-verdict`, after its post-Pass greenfield sweep is green; a lap with no owner test skips the sweep, `loop-verdict` step 0):**
   - **Model C:** merge the PR per [`references/push-safety.md`](references/push-safety.md) § Merge (`git-workflow` rule § Guarding `main`), which also deletes the merged branch. Nothing else is committed before the merge: the task was archived in step 3 and the sweep's commits are already on the PR. When the owner merges it themselves, that merge is the Pass (`loop-verdict` step 3). Nothing is committed to the merged branch afterwards. The next lap starts from `origin/main` and pushes with a plain push. If the merged branch could not be deleted, never force-push: use a new branch name (no-github-clicks D5).
   - **Model A/B:** promote per [`references/modes-ab.md`](references/modes-ab.md) § Production landing.


## Examples

**Example 1 — Model C**
Input: lap `tasks-csv-export`, check clean.
Output: commit `feat: Export tasks as CSV` with a body; push `feat/tasks-csv-export`; PR to `main` with the check summary; Cloudflare preview link from the bot comment; CI green → loop-verdict.

**Example 2 — red CI**
Input: CI `test` fails on a timezone-dependent assertion.
Output: [`spec-debug-runtime`](../spec-debug-runtime/SKILL.md) finds that the test assumes local time. Fix the test setup (no skip, no quarantine), push, CI green → loop-verdict.

## Output

```text
Shipped: <PR link | commit link (Model B)> · preview: <url> · CI: green · Next: loop-verdict
```

## Not for

| Case | Use |
|---|---|
| Auditing the change | [`loop-check`](../loop-check/SKILL.md) |
| Owner test, Pass / Change / Drop | [`loop-verdict`](../loop-verdict/SKILL.md) |
| Fixing a red check whose cause is unknown | [`spec-debug-runtime`](../spec-debug-runtime/SKILL.md) |
