---
name: loop-orchestrate
description: >-
  Runs several laps of the product-owner loop at once: owns the backlog, starts one session per
  independent task, settles or relays thread questions, and merges each thread's PR after the
  owner's Pass. The owner talks only to the orchestrator. Use when two or more ready tasks touch
  different feature areas and the owner accepts the parallel run offered at Stop 1, when sessions
  of an earlier run are still active, or when the owner says "orchestrate", "run these in
  parallel", "work the backlog". Not for a single task (router runs the plain loop) or one lap's
  stage work (each loop-* skill).
---

# loop-orchestrate

When this skill is done, every ready task has been built in its own session, and the owner has tested and decided each result from one conversation, answering only questions nobody else could. Decisions: `documentation/DOC_DECISION_LOG.md` § orchestrator-parallel-laps.

## Edges

| Field | Value |
|---|---|
| In | `src/config/app-tasks.json`, `documentation/DOC_APP_VISION.md`, owner messages, active sessions, open lap PRs |
| Out | Thread sessions; backlog edits landed on thread PRs; its threads' cards on the repo's owner board (tests, and the decisions and jobs threads send it); one status line per turn; merged PRs |
| Calls | to rank → [`loop-backlog`](../loop-backlog/SKILL.md) steps 2–4 · threads start at → [`loop-refine`](../loop-refine/SKILL.md) · handoff format → [`loop-verdict`](../loop-verdict/SKILL.md) · every owner ask on surfaces with artifacts → [`owner-board.md`](../loop-verdict/references/owner-board.md) · on Pass → [`loop-ship`](../loop-ship/SKILL.md) · a mistake repeated across threads → [`meta-learn-lessons`](../meta-learn-lessons/SKILL.md) · when done → [`router`](../router/SKILL.md) |
| Called by | [`router`](../router/SKILL.md), [`loop-backlog`](../loop-backlog/SKILL.md) |
| Next | [`router`](../router/SKILL.md) |
| Owner stops | Yes to the run · new tasks it proposes · Stop 2 per PR · stop-list items ([`agent-behavior` rule § When to ask](../../../.claude/rules/agent-behavior.md)) it can't settle |

## Steps

1. **Orient.** List active sessions: page `list_sessions` (limit 100) until `has_more` is false and match the `run:` tag or `parent_session_id` on each row. After a restart `children: true` misses the earlier threads (they have the old parent), and the `tags` filter fails from inside a session. Thread sessions tagged with a run and a lap slug, with an orchestrator as parent, mean a run is in flight: rebuild status from them and from open lap PRs, then run the title sweep (step 3) once.
2. **Dispatch** every task the owner approved, in the owner's own turn, overlapping ones included. In the Claude app a session can't be started on a turn another session's message began, so a start postponed to a thread's report turns into a question to the owner. Start a task whose feature areas, guessed from the task text, overlap a running one as held: tag it `waits-on:<lap-slug>`, title it per step 3 *Titles*, and brief it to refine and plan now and to build only when told its blocker has landed, after updating from `main`. There's no cap. Start each as a separate session the owner can watch, titled with the task's backlog title and tagged with the run and lap slug. Its brief: the task, the lap slug, run the lap from `loop-refine` to a green PR, report questions and results back (including when it needs another thread's result, and when its PR is merged or closed), leave `app-tasks.json` alone, and never rename its session.
3. **Run** on every event (thread report, owner message, merge):
   - **Titles** — the owner reads a thread's state from its title, and only the orchestrator renames:
     - *Set:* a working thread's title is its task's backlog title, with no status. When a thread must wait on another (it reports needing another thread's result, or you hold it after the overlap re-check), in one action tell it to pause, tag it `waits-on:<lap-slug>` per blocker, and rename it `⏸ <goal> · waits on <blocker goal>` (several blockers joined with ` + `). Waiting on the owner gets no prefix; the app already marks it.
     - *Clear:* once every `waits-on` blocker is done, in one action remove the tags, restore the plain title, and message the thread: after a merge, update from `main` and continue; after a Drop, re-check its brief: continue if it doesn't need the dropped change, otherwise re-scope it, and ask the owner only if neither works.
     - *Sweep:* runs on the actions that can finish a blocker (your own merge or Drop, a thread reporting its PR merged or closed, a failed-thread notice) and once in step 1. It clears waits whose blockers are done, archives every thread whose lap ended (PR merged or closed, a report delivered by a thread with no PR, a failed thread whose task is back on the backlog), resets any title that differs from the expected one, and names a failed blocker in the status line. The expected title is the task's title on the thread's branch or its PR title, not on `main`: retitles ride thread PRs. The owner's Pass, merge or Drop, or a delivered report, is the acknowledgement `archive_session` asks for; archive in the same action. No timed check-ins and no PR watch; each thread watches its own PR.
   - **Questions:** answer what the vision, recorded decisions or another thread settle; the rest, and every job only the owner can do, become cards you write on the owner board, one decision at a time per thread ([`asking.md`](../loop-refine/references/asking.md)); threads never ask the owner directly. Relay each answer to its thread and finish the card. A waiting thread parks; the others go on. Protected-file consent you relay doesn't clear a thread's auto-mode safety check: have the thread bundle its protected edits into one script, and card a job linking its session so the owner approves there once (thread-consent D1).
   - **Briefs:** when a thread reports its edges, re-check overlap; hold or re-scope a thread that overlaps or drifts. Tell a thread when another one's change affects it.
   - **Backlog:** reorder without asking and report it; write the split, slice and re-check tasks a thread reports exactly as reported, and hold slices of one outcome in order ([`loop-refine/references/outcome-slices.md`](../loop-refine/references/outcome-slices.md) § Under loop-orchestrate); turn the owner's remarks into tasks; propose tasks for gaps between the vision and the app. On a thread's turn, list a newly approved task in the status line and start it on the owner's next message without asking again. When a thread reports a split, in one action retitle that thread's task to the title it reports, rename its session to match (*Set*), and rename any thread waiting on it, so the archive at Pass names what landed ([`loop-refine/references/one-piece.md`](../loop-refine/references/one-piece.md) § After the answer).
4. **Stop 2.** (Under Model B there's no PR: a thread's lap is green when its `pnpm ci:wait <sha>` exits 0; a cancelled run is never a failure.) For each green PR, commit its task's archive and any pending backlog edits onto its branch, so a merge on GitHub is still a complete Pass. A PR whose brief has no owner test merges on green without a question; where artifacts exist it gets a done card with its `watch` line on the board and the status line keeps only a count, otherwise the status line carries its `Watch for:` (`loop-verdict` step 0). Then put each remaining PR on the repo's [owner board](../loop-verdict/references/owner-board.md); you write its card, not the thread. Where the surface can't publish artifacts, post one handoff in chat listing each remaining PR in the `loop-verdict` format instead, with a verdict per PR. On Pass, the thread runs the post-Pass [greenfield sweep](../loop-check/references/greenfield-sweep.md) on its PR (`loop-verdict` step 3); once CI is green, land it per [`loop-ship`](../loop-ship/SKILL.md) step 8 (Model C: merge the PR; A/B: promote when the owner asks) and archive its session. Update another branch from `main` only when it is next to merge, its thread needs the merged change, or GitHub reports a conflict, and resolve conflicts yourself (the decision log and the backlog JSON conflict on every merge; that isn't overlap; ci-cost D5). A Change goes back to its thread; a Drop closes the PR and archives the session.
5. **Finish** when nothing is ready or in flight: run the sweep (step 3) so only threads waiting on the owner stay open, write the run summary on the owner board ([`owner-board.md`](../loop-verdict/references/owner-board.md) § Steps 6), end with `Run finished · Merged: <n> · Open: …` (§ Open line), and hand back to the router.

Threads report back through whatever the surface supports: messages, or their branch, PR and transcript, which the orchestrator reads.

## Examples

**Example 1**
Input: "CSV export" (tasks), "Avatar in top bar" (layouts) and "Rename tasks column" (tasks); the owner says yes.
Output: three sessions start in the owner's turn; the rename task starts held behind CSV export (refine and plan now, build after CSV export lands). The avatar thread asks which image size to use; the profile README records it, so the orchestrator answers. Later both PRs land as cards on one owner board, and chat gets `Open: 0 decisions, 2 tests · <url>`.

## Output

One status line per turn:

```text
Running: <task> — <Building: … line until the owner saw it> · Open: <X> decisions, <Y> tests · <board url> · Merged without a test: <n> · Held: <task> (waits on <task>) · Not started: <task> (<reason: not approved yet, or starts on your next message>)
```

## Not for

| Case | Use |
|---|---|
| A single task | [`router`](../router/SKILL.md) → plain loop |
| One lap's stage work | That stage's `loop-*` skill |
