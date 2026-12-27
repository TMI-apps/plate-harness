---
name: spec-ideate-directions
description: >-
  Devises the directions for solving a researched problem: a why-chain from what the user notices
  to the need behind it, then directions from the shallowest one that removes the cause to one
  step deeper each time, existing things before new mechanisms, only real choices. Ends in an
  owner pick on the owner board or, when one direction remains, a one-line short form. Use when a
  problem, tester note or signal has a research note and the solution is open — "what are our
  options", "how could we solve this", "give me directions", "brainstorm". Not for looking into
  the problem (use spec-research-problem) or a change the owner already chose (use loop-refine).
---

# spec-ideate-directions

The one home for devising options to a "how do we solve this" question. When this skill is done, the owner has picked a direction with the evidence in front of him, or the single remaining direction is named with the reason there was no choice. It does no research of its own: what it does not know it sends back.

## Edges

| Field | Value |
|---|---|
| In | The problem in one or two sentences in the user's words; the evidence, verbatim; a research note ([`spec-research-problem`](../spec-research-problem/SKILL.md) § Output) with no open `Could not find` line |
| Out | A directions card on the owner board, or the short form (§ Output); the owner's pick in the lap's `DECISIONS.md` |
| Calls | if the problem, the evidence or the note is missing, a `Could not find` line is open, or the owner answers "explore first" → [`spec-research-problem`](../spec-research-problem/SKILL.md) · when the owner must pick → [`references/directions-card.md`](references/directions-card.md) |
| Called by | [`loop-refine`](../loop-refine/SKILL.md) (the solution is open), [`loop-plan`](../loop-plan/SKILL.md) (a fork on how to solve it), [`spec-simplify-flow`](../spec-simplify-flow/SKILL.md) (how to simplify), [`spec-research-problem`](../spec-research-problem/SKILL.md) (a problem with the solution open) · owner |
| Next | Back to the caller: the pick, or the single direction, becomes the brief's In scope or the plan's approach |
| Owner stops | The pick, when two or more directions remain (a true tie: each deeper one solves more and costs more); a direction that itself needs an owner decision ([`agent-behavior` rule § When to ask](../../../.claude/rules/agent-behavior.md)) |

## Steps

Check the input first. If the problem, the evidence or the research note is missing, or a `Could not find` line is open, stop and go back to research or the owner: directions built on a guess look as solid as the others.

1. **Why-chain.** From what the user notices, through each cause, to the need behind it. Every link carries its evidence or is marked as an assumption.
2. **Floor.** The shallowest direction that removes the cause. Nothing shallower is offered: no direction that only hides the symptom. A solution named in the request is one candidate, not the frame.
3. **One step deeper, each time.** Each next direction acts one link further down the chain and states what it solves extra and what it costs extra. A direction that acts on an assumed link says so. When the assumption is a fact more looking could settle, the direction is not offered: it is what "explore first" would look into. When it is about what the owner wants, it is offered, because his pick settles it.
4. **The deepest link.** Explore whether the step or the flow can go away. Show that direction only when it is sensible; write no verdict when it is not.
5. **What exists first.** At the same depth, a direction that starts from or extends something existing comes before a new mechanism (burden of proof: [`grounding.md`](../loop-refine/references/grounding.md) § Ride vs new). Today's workaround counts as existing: a direction that builds only the gap it leaves comes first.
6. **Only what fits how we build.** A direction that would bend a rule is not offered. One that needs an owner decision says so.
7. **Doubtful premise.** When every direction rests on a link that the thread, the vision or the repo puts in doubt, one direction drops it, concrete and grounded in the repo: a smaller or different capability, an existing flow or surface, a package or shipped example ([`spec-reuse-package`](../spec-reuse-package/SKILL.md)), deferring it, or a config or content change without code. A generic "rethink the approach" is never a direction (refine-core-path D2).
8. **Count the real choices.** Do not pad, and do not build options from a list of axes. When one direction remains, say so.
9. **Hand over** in the form that fits (§ Output), and record only the owner's pick, in his words ([`references/directions-card.md`](references/directions-card.md) § What is recorded).

## Examples

**Example 1 — one direction remains**
Input: tester note "With a long backlog I scroll the whole list to find one task by name", research note at rung 2 (the list has no filter; one tester, frequency unknown).
Output: chain: scrolls the whole list ← no way to narrow by name ← (assumed) the list holds finished tasks too. Floor: a name filter on the list. The next link is an assumed fact that more looking could settle, so nothing deeper is offered. `Built: name filter on the task list. No choice because the deeper link is an unchecked assumption. Research rung 2.`

**Example 2 — refuses without a note**
Input: owner-direct "give me options for making export faster to reach". No research note.
Output: no directions. Research runs first; the directions follow from its note.

## Output

**Owner picks** when two or more directions remain that differ in what users get. A directions card on the owner board, built per [`references/directions-card.md`](references/directions-card.md): the evidence, the problem, what exists and the rung reached, the why-chain, the directions floor first, the agent's recommendation folded shut, and the two fixed answers "None fits" and "Explore first". With the away switch on, the agent takes the floor and logs it as `agent-pick`.

**Short form** when one direction remains, or the directions differ only technically with no lasting difference for users:

```text
Built: <direction>. No choice because <…>. Research rung <n>.
```

## Not for

| Case | Use |
|---|---|
| Finding out what the problem is, or what exists | [`spec-research-problem`](../spec-research-problem/SKILL.md) |
| A change the owner already chose (a decided change) | [`loop-refine`](../loop-refine/SKILL.md): his choice is never shrunk or re-opened here |
| Forks that are not "how to solve it" (scope meaning, placement, generality, safeguards) | [`fork-checklist.md`](../loop-plan/references/fork-checklist.md) |
| How a question is put to the owner | [`asking.md`](../loop-refine/references/asking.md) |
