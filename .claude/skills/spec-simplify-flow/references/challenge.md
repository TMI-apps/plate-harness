# Challenge — lenses for simplifying one flow

Read by [`spec-simplify-flow`](../SKILL.md) § Steps 2–5, which is the procedure. Inside the loop only the stop list stops the work; the direction pick follows [`spec-ideate-directions`](../../spec-ideate-directions/SKILL.md).

Simplify before optimizing, in this order: remove → merge → reorder → automate or default → refactor → add new code (last resort). Never code-golf: linear readability beats brevity. Look at the flow and at the code behind it in the same pass, unless the owner scoped it to one.

## The map

Entry point, ordered steps, decision points, success state, error paths, and the files and functions behind them. Count the steps, the decisions the user must make, and the inputs they must give.

## Flow lenses

Existence (does this step need to exist) · value (what the user gains from it) · redundancy (done elsewhere) · timing (later, lazily, in the background) · defaulting (a smart default removes the choice) · combination (two steps become one) · trust boundary (the server or source of truth removes client complexity) · failure mode (what really breaks if it goes).

Tag each step: `[delete]`, `[merge-with:<step>]`, `[default]`, `[defer]`, `[automate]`, `[keep]`.

## Code lenses

Data flow (shape changes and transformation chains that can be consolidated) · control flow (nesting that guard clauses would flatten) · sparseness ("just in case" generality, custom logic a standard feature replaces) · abstraction (thin wrappers and pass-through helpers that hide the story).

Tag each finding: `[prune]`, `[flatten]`, `[consolidate]`, `[inline]`, `[replace-with-standard]`, `[keep]`.

## Directions

Devised by [`spec-ideate-directions`](../../spec-ideate-directions/SKILL.md), not here: the shallowest direction that removes the cause first, one step deeper each time, and replacing the whole flow only as its deepest link, when that is sensible. This file adds what a flow direction states inside that skill's fields: steps before → after, code complexity before → after, what is removed or merged or defaulted, the risk, the scope, and why it serves the user's goal better.

## Limits

- One flow or feature; no repo-wide hotspot sweep and no architecture migration.
- Fewer steps and a clearer flow come before metrics.
- A security or compliance requirement stays; simplify around it.
- Constraints the owner named stay.
