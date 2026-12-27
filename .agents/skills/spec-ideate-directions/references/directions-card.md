# Directions card

Read by [`spec-ideate-directions`](../SKILL.md) § Output when the owner picks. It is a decision card on the [owner board](../../loop-verdict/references/owner-board.md), not a second page type. A sketch that helps makes it a visual decision (same file § Visual decisions); the board shows no fold there, so the recommendation is left off that card. Card mechanics, ids and the answer loop stay in that file.

## Order

`context` tells it in this order, one short block each, so the owner reads the facts before the options:

1. **The evidence**, verbatim.
2. **The problem**, one or two sentences in the user's words.
3. **What exists**, each item with its basis (where it was seen, how often), then `Research rung <n>` and what was not looked at.
4. **The why-chain**, one link per line, assumptions marked.

## Directions

`options`, floor first, each deeper one after it. No option carries `recommended`: the order is the depth. Each `description` has the same fields, one per line:

```text
Acts on: <the link in the chain>
You see: <what the user sees>
Solves extra: <beyond the direction before it; the floor: the cause it removes>
Costs extra: <beyond the direction before it>
Leaves open: <what stays unsolved>
Size: <n> tasks
```

Size is a number of tasks (laps), never time. For a flow, `You see` carries the steps before → after and what is removed, merged or defaulted; `Costs extra` carries the risk and the code that changes.

## Recommendation, folded shut

The card's `recommendation` field holds the agent's pick and one line of why. The board shows it closed, under the options, so the owner forms his own view first. Default: the floor. This is how a directions card meets the rule's "recommended one first and labelled": the directions go lightest to strongest as that rule orders approaches, and the label sits in the fold (research-ideate D5). Without artifacts, the question tool lists the directions in the same order and the grounding message ends with the recommendation.

## Two fixed answers

After the directions, always:

- **None fits** — the owner writes his own direction in the note. It gets a second round, worked out with the same fields, as a new round of the card.
- **Explore first** — back to [`spec-research-problem`](../../spec-research-problem/SKILL.md), one rung deeper than the note reached; the card returns as a new round with the new note.

The card stays within the four options a decision may have ([`agent-behavior` rule § How to ask](../../../../.claude/rules/agent-behavior.md)): usually one or two directions and the two fixed answers. With three real directions, "None fits" leaves the list and the owner writes his own direction in the card's message box (the question tool's own "Other"). More than three directions is a sign of padding: count again.

## What is recorded

Only the owner's pick, with his words, as a Closed row in the lap's `DECISIONS.md` ([`decisions-template.md`](../../loop-refine/references/decisions-template.md)). The row may name the other directions by label under `considered:`. It holds no verdict on them, and neither does anything else: a direction not picked, and the agent's judgement of it, is never written as "cannot" or "must not" and is never cited later as a reason not to do it. The owner can pick it any time.
