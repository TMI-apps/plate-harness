# Intake check

How [`loop-refine`](../SKILL.md) step 2 reads what kind of request it has before the brief is drafted. A request where the owner already chose what to build is refined as it stands; a request that is still a problem, or a signal from someone else, first needs to know who has the problem, what they do today and how much evidence stands behind it, or the brief scopes a solution nobody checked. The counterpart of [`ready-check.md`](ready-check.md), which checks the finished brief. Adopted from Compound Engineering's product pressure test (`ce-brainstorm` § 1.2, v3.38.2) (refine-intake-check D1).

## Judge the state

Run it after the one-piece check; on a split request, judge the chosen piece. From the request's wording and context alone (no task field holds it), pick one:

1. **Decided change:** the owner already chose what to build ("add a CSV export button to the tasks page"). Refine it as it stands; skip the rest of this file and the directions. Research still looks at the spot, and climbs only on its other signals.
2. **Problem or need:** the owner names what is wrong or wanted, but the solution is still open ("I can't get my tasks out of the app").
3. **Outside signal:** the request carries someone else's words: user feedback, a tester note, a complaint, a signal-adapter row.

A request that names a concrete screen, control or behavior is a decided change, even when its description says why users want it. Between a problem and an outside signal, when unclear, take the outside signal. Both climb research to at least the thing (rung 2) and leave the solution open ([`spec-research-problem`](../../spec-research-problem/SKILL.md) § Signals).

## From the research note (states 2 and 3)

How far to look is the research skill's call, not this file's. From its note and the request itself, answer:

- **Who has it:** which user or role, as narrowly as the evidence allows.
- **Today's workaround:** what they do now (the note's `Today's route`), and what it costs them.
- **Smallest version:** the floor from [`spec-ideate-directions`](../../spec-ideate-directions/SKILL.md), which devises the directions; a good workaround shrinks it to the gap the workaround leaves. Never shrink a solution the owner named; this applies only while the solution is open.
- **Evidence** (state 3): how many people, how often, and where it came from.

Write `unknown` for anything the sources don't show; never guess a number or a person. When the outcome depends on it (it would change the direction or the scope), it is no silent `unknown`: it is a `Could not find` line in the research note, a question for the owner asked before the brief is drafted (research-ideate D6).

## Into the brief

- **Problem:** the one sentence names who has it and what it costs them.
- **In scope:** the picked direction, or the floor when one direction remains; not the first solution that came to mind.
- **Evidence / Workaround line** under § Problem ([`brief-template.md`](brief-template.md)), for states 2 and 3 only.

This check adds no owner question of its own; the `Could not find` lines are research's. When an answer would choose product behavior or scope that nothing settles, it is a gap: step 6 handles it like any other, under the stop list of [`agent-behavior` rule § When to ask](../../../../.claude/rules/agent-behavior.md).
