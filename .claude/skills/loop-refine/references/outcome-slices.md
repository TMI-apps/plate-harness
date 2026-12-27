# Outcome slices

How one outcome stays one outcome when a size cut spreads it over several laps. Each slice still gets its own brief, PR, preview and verdict, so a wrong direction costs one slice (skill-loop D44); this file keeps the goal, the order and the done check across them. Written by [`loop-refine`](../SKILL.md) step 8 and [`loop-plan`](../../loop-plan/SKILL.md) step 7; read by [`loop-backlog`](../../loop-backlog/SKILL.md), [`loop-verdict`](../../loop-verdict/SKILL.md) and [`loop-orchestrate`](../../loop-orchestrate/SKILL.md) (outcome-record D2–D5).

## When

A **size cut** of one outcome: the work is larger than M, or the plan grows past M. Pieces that [`one-piece.md`](one-piece.md) separates are different outcomes; they stay unlinked tasks.

## The slices

- **Id:** the cutting lap's slug. Set it as `outcome` on the cutting lap's own task and on every follow-up slice (schema: `src/features/tasks/README.md`).
- **Outcome line:** each follow-up slice's description starts with `Outcome: <goal> · Done when: <outcome-level check>.`, then that slice's own part. The cutting lap's brief states the goal; the line is how it outlives the lap folder. Every open slice carries the same line.
- **Where:** in cut order, right after the current top task. The slices ride the cutting lap's PR, so they reach the default branch together with the line.
- **Brief:** § Size names the id ([`brief-template.md`](brief-template.md) `Cut into laps:` line).

## Order

- An open earlier slice blocks the next one ([`loop-backlog`](../../loop-backlog/SKILL.md) step 4.1). A slice is refined only after the previous slice has landed, so it is planned with what the earlier verdicts taught.
- Refining a slice: read its outcome line and keep the brief inside that goal. A slice that no longer fits the goal is a re-check (§ After a verdict), not a silent rewrite.
- The owner naming a later slice ("do slice 3 now") wins ([`loop-backlog`](../../loop-backlog/SKILL.md) step 1).

## After a verdict

**Change or Drop on a slice:** re-check each remaining open slice of the outcome against what changed or was dropped.

- **Keep** it when it doesn't need what changed or was dropped.
- **Re-scope** it (rewrite its own part) when that keeps the goal.
- **Ask the owner** only when neither keeps the goal: the outcome line is a recorded decision (the cutting lap settled it), so this is a conflict with it ([`agent-behavior` rule § When to ask](../../../../.claude/rules/agent-behavior.md)). One question, per [`asking.md`](asking.md): new goal, drop the remaining slices, or keep them as they are. With the away switch on, it parks as an Open row.
- A changed goal is rewritten in every remaining slice in the same edit, so the lines never differ.
- **Drop:** slices that exist only on the closed PR's branch (the slices the dropped lap cut) are written with the Drop archive change ([`loop-verdict`](../../loop-verdict/SKILL.md) step 5.2), so the kept ones reach the default branch with it.

Same rule as a dropped blocker under the orchestrator (orchestrator-parallel-laps D12).

## Done

When the outcome's last open slice lands (a Pass, an owner merge, or a merge on green with no owner test, [`loop-verdict`](../../loop-verdict/SKILL.md) step 0), check the done-when line against the merged code. If it fails, add one task with the same `outcome` for the gap, right after the current top task, and say so in the verdict line.

## Under loop-orchestrate

A thread doesn't edit `app-tasks.json` (orchestrator-parallel-laps D3). It reports each slice, re-scoped slice and gap task as a full task object, `outcome` included, and the `outcome` id for its own task, and the orchestrator writes it unchanged. The orchestrator starts a slice only after the previous slice of its outcome has merged.

## Example

Brief "Import contacts from CSV" is size L. Cut: this lap (`contacts-import`) builds parsing and preview; two slices follow with `outcome: "contacts-import"`, each starting `Outcome: owners import a contacts CSV into the app · Done when: a 500-row CSV imports with duplicates merged.`: "Merge duplicates on import" and "Import progress and errors". The owner Drops "Merge duplicates" (wrong rule). Re-check: "Import progress and errors" doesn't need it → keep. The done-when names duplicates, so the goal no longer holds → one question: new goal without duplicate merging, or a new slice for it.
