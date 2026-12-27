# Grounding the brief in the repo

How `loop-refine` builds the perimeter, non-goals and neighbor map that go into `BRIEF.md`. The question format is [`asking.md`](asking.md).

Work from the outside in: problem and success, perimeter, non-goals, then the neighbors and where the work attaches, then generality ([`loop-plan/references/fork-checklist.md`](../../loop-plan/references/fork-checklist.md) § Generality), then edge decisions, and the interior only where an edge choice constrains it. Draft the first three from the task, the vision and the feature READMEs. How far to read the code is not decided here: [`spec-research-problem`](../../spec-research-problem/SKILL.md) sets it, and the hook map below is the form its findings on the thing (rung 2) take in the brief.

## Hook map

For each neighbor, in the words the user knows it by (file and symbol detail is for `loop-plan`):

1. **Name:** auth, notifications, import, …
2. **Loop:** trigger → path → outcome, traced end to end (UI → hook or service → API or edge → database), or `Not found` / `Uncertain`.
3. **Hook point:** where this work rides, if it rides. Provisional until that neighbor's edge decisions are settled; `TBD` when no loop exists.
4. **Fork cost:** one line on what a new path would duplicate, or `N/A`.

**Verify before you state.** Name a loop or behavior only after reading enough to be confident; otherwise write `Uncertain — only read X so far` or `Not found in repo` (the research note's basis rule: where it was seen, how often). This is a self-check; before sizing, a fresh subagent re-checks the brief's claims ([`claim-check.md`](claim-check.md)).

## Ride vs new

For each neighbor, decide whether the work **rides** the existing loop (same flow and data path, extended) or forks a **new** one.

**Standard technique first** (foundations D1). Before riding a precedent (existing code, a twin of another feature, a mock or experiment, an earlier lap or brief), name the standard technique for the new requirement and compare the precedent's mechanism against that, not the precedent against itself. A mock or existing feature is evidence of a look or a need, not a choice of mechanism. This challenge covers mechanism only: a look or behavior the owner approved (a demo, screen or mockup) is the target, not a precedent to challenge, and changing it is a scope fork ([`ready-check.md`](ready-check.md) check 6). A precedent whose mechanism is the wrong tool for the requirement is a reason to fork; when the precedent itself should change, say so and add a `Foundation:` task ([`loop-plan/references/debt-signals.md`](../../loop-plan/references/debt-signals.md)).

Once that check passes, the **burden of proof is on the new path**: state a repo-grounded reason the existing one can't absorb the work (a divergent concept, incompatible constraints, unacceptable coupling). When no loop exists, a new path is justified; log it with what it must not duplicate later.

Riding or forking is a scope question (it changes consistency, divergence risk and coupling), so it goes to the owner when it is a true tie (`agent-behavior` § When to ask); otherwise log the clear winner. File and mechanism choices stay with the agent.

## Non-goals

Often the most valuable part of the brief. Two lists, each item marked **deferred** (not now) or **excluded** (not ever):

- **Will NOT do:** capabilities a reasonable person might assume are included.
- **Will NOT touch:** existing behavior that stays unchanged, grounded in what you verified.

When there are none, say so.
