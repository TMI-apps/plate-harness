---
name: loop-verdict
description: >-
  Stop 2 of the product-owner loop. Hands the owner the preview link, test steps, the check
  summary, the recorded-decision lines and rule changes the PR carries, then asks one question:
  Pass, Change or Drop (none for a lap with no owner test; on the owner board where artifacts exist). Pass merges or promotes (the owner merging the PR counts as a Pass); Change runs lessons on the
  same PR and turns the feedback into the next top request; Drop closes the PR. Use when a lap's
  PR is green with a preview, when the owner reports test results ("looks good", "ship it",
  "this is wrong", "drop it"), or asks what is waiting for them. Not for shipping steps
  (use loop-ship) or picking the next task (use loop-backlog).
---

# loop-verdict

**Stop 2.** The owner judges the real thing, a working preview, before anything reaches production (skill-loop D11, D47). When this skill is done, the lap is merged and archived, turned into a Change request, or dropped, and the loop is back at Stop 1.

## Edges

| Field | Value |
|---|---|
| In | PR and preview link, check summary, the brief's success check (`BRIEF.md`, or the XS `brief` row in `DECISIONS.md`), PR diff of decision homes (feature READMEs, `documentation/DOC_APP_VISION.md`, `.claude/rules/**`, `.agents/skills/**`), parked questions, plan **Notes during development** |
| Out | Merge / promotion (via `loop-ship`), archived task, closed PR, or feedback tasks on the backlog; lessons committed to the same PR |
| Calls | if the verdict is Pass → [greenfield sweep](../loop-check/references/greenfield-sweep.md), then [`loop-ship`](../loop-ship/SKILL.md) (merge / promote) · if the verdict is Change or Drop (any non-Pass counts as trouble, skill-loop D50) → [`meta-learn-lessons`](../meta-learn-lessons/SKILL.md) · where artifacts exist → [owner board](references/owner-board.md) · if the lap is a slice of an outcome (its task has `outcome`) → [`loop-refine/references/outcome-slices.md`](../loop-refine/references/outcome-slices.md) · after any verdict → [`loop-backlog`](../loop-backlog/SKILL.md) |
| Called by | [`router`](../router/SKILL.md), [`loop-ship`](../loop-ship/SKILL.md), [`loop-orchestrate`](../loop-orchestrate/SKILL.md) |
| Next | [`loop-backlog`](../loop-backlog/SKILL.md) |
| Owner stops | Stop 2 itself — one question, Pass / Change / Drop ([`agent-behavior` rule § How to ask](../../../.claude/rules/agent-behavior.md)) |

## Steps

0. **No owner test** (`BRIEF.md` § Owner test, or the XS `brief` row's owner test, is `none`): don't ask Pass / Change / Drop. The owner's answer at Stop 1 or the protected-file consent is the Pass. With CI green: under Model C run [`loop-ship`](../loop-ship/SKILL.md) step 8 (merge); under A/B the lap is already on `develop` and reaches production with the next promote the owner asks for. The post-Pass greenfield sweep is skipped. If this was an outcome's last open slice, check its done-when ([`outcome-slices.md`](../loop-refine/references/outcome-slices.md) § Done). Then post one line: `Merged <PR> · Watch for: <how the owner would notice it's wrong the next time they use it>`, plus ` · Gap task: <title>` when that check added one. A problem found later is a Change request: a fix or revert task at the top of the backlog. Then go to [`loop-backlog`](../loop-backlog/SKILL.md) (owner-test D1). Where artifacts exist, that line goes on the owner board as a done card with its `watch` instead of chat (afk-board D3, standing-board D1).
1. **Collect only what the owner needs to test and decide:** the preview URL; two or three things to try from the success check, each with what they should see; what the checks couldn't cover; any choice they would notice in the app that they didn't ask for. Decisions stay in the PR body.
2. **Post the handoff** (§ Output). On a surface with artifacts, the handoff is a card on the repo's [owner board](references/owner-board.md), chat gets only the Open line, and the verdict comes back from the board (test-board D2, standing-board D1). Read the lap's entries before you write or rewrite its card ([`owner-board.md`](references/owner-board.md) § Steps 4). A verdict from the board, in chat or by a merge ends, in steps 3–5, with the lap's card finished (§ Steps 5). Otherwise ask one question with the question tool (`agent-behavior` rule § How to ask): **Pass / Change / Drop**, with a challenge option when one is grounded.
3. **Pass.** The PR already carries the archived task (`loop-ship` step 3), so a Pass needs no bookkeeping commit (merge-is-pass D1). It does start cleanup mode (greenfield-cleanup D1).
   1. **The owner merged it** without a verdict in chat: that merge is the Pass (merge-is-pass D2). Stop watching the PR and say in one line that the merge was read as a Pass. Debugging logs kept for the owner's test become a backlog task to remove them.
   2. **Otherwise** run the post-Pass [greenfield sweep](../loop-check/references/greenfield-sweep.md) first. Commit what it finds to the lap (Model C: the same PR; A: a follow-up PR to `develop`; B: a push to `develop`) and wait for green CI; then run [`loop-ship`](../loop-ship/SKILL.md) step 8 (merge on Model C, promote on A/B). The owner doesn't re-test: the sweep doesn't change behavior.
   3. Non-blocking remarks become new backlog tasks after the current top one (skill-loop D17). If this was an outcome's last open slice, check its done-when ([`outcome-slices.md`](../loop-refine/references/outcome-slices.md) § Done). The lap folder is left for the next [`loop-backlog`](../loop-backlog/SKILL.md) catch-up, which removes it once the lap has landed (onboarding-first-lap D4).
4. **Change:**
   1. Run [`meta-learn-lessons`](../meta-learn-lessons/SKILL.md): a non-Pass verdict is the trouble signal (skill-loop D50). Feed it the verdict plus any red CI, size overrun, or mistake signals in **Notes during development**, and commit each rule or skill edit to this PR only after the owner's yes on a consent decision card, or in chat without artifacts (merge-is-pass D3).
   2. Write the feedback as the top backlog task, linked to this lap (same branch and PR; a fix round stays on the PR, skill-loop D11).
   3. A slice of an outcome: re-check the remaining slices ([`outcome-slices.md`](../loop-refine/references/outcome-slices.md) § After a verdict).
   4. Hand to [`loop-backlog`](../loop-backlog/SKILL.md), which starts it at once (owner-named task, skill-loop D26) → `loop-refine` sizes the fix depth (skill-loop D50).
5. **Drop:**
   1. Close the PR (skill-loop D48).
   2. The task is still open on the default branch, because its archive only lands through the merge. Archive it there with `status: "done"` and a `dropped: <one-line reason>` note in the description; under Model C that change rides the next lap's branch and PR.
   3. A slice of an outcome: re-check the remaining slices and write the kept ones with that archive change ([`outcome-slices.md`](../loop-refine/references/outcome-slices.md) § After a verdict).
   4. Run [`meta-learn-lessons`](../meta-learn-lessons/SKILL.md) (a Drop is a non-Pass verdict). With no PR left to ride, its edits become one backlog task ("lessons from <lap>"), placed after the current top. Then go to [`loop-backlog`](../loop-backlog/SKILL.md).

## Examples

**Example 1 — Pass**
Input: owner: "works on my phone, ship it".
Output: the PR already archives "Export tasks as CSV"; merge it (Model C); `Merged #42 · task archived · Next: loop-backlog`. If the owner had merged #42 without a word, the same result, with one line saying the merge was read as a Pass → Stop 1 opens with the reordered backlog.

**Example 2 — Change**
Input: owner: "CSV should include due dates, and the button is hard to find".
Output: `meta-learn-lessons` runs on the verdict (every Change does, skill-loop D50) and finds nothing to persist. One top task "CSV export: add due dates, move the button to the toolbar", linked to the same PR → loop-backlog → loop-refine sizes it XS → fix round on the same PR.

## Output

The handoff, at most six short lines; everything else stays in the PR body:

```markdown
**Ready to test:** <preview url>
Try: 1. <action> → <what you should see> 2. …
Checks couldn't cover: <one line> | —
I picked: <a choice you'd notice in the app that you didn't ask for> | —
```

Where artifacts exist these lines are the card's fields, not chat. Without artifacts, the Pass / Change / Drop question tool call follows as the last element (`agent-behavior` rule § Turn ending); no text ask repeats it.

## Not for

| Case | Use |
|---|---|
| Committing, pushing, fixing CI | [`loop-ship`](../loop-ship/SKILL.md) |
| Choosing or ordering the next task | [`loop-backlog`](../loop-backlog/SKILL.md) |
| Rolling back a released change | A Change request: a revert PR at the top of the backlog (skill-loop D52) |
