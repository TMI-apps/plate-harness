---
name: spec-simplify-flow
description: >-
  Simplifies one concrete user flow or feature — fewer steps, clicks, states and code — and
  checks it against common product practice: maps the current flow and code surface, audits
  both, decides whether aligning with industry standards is worth it, and hands the findings to
  spec-ideate-directions for the directions. Use when a request or plan grows a flow, when a flow feels
  overbuilt or unlike other apps, or when the owner asks "simplify this", "is this overbuilt",
  "should we align with how others do it". Not for cross-feature code duplication (loop-plan
  deepen-modules) or performance (use spec-optimize-performance).
---

# spec-simplify-flow

When this skill is done, the flow has a smaller, clearer shape, or a recorded reason why the current one is right. It names the direction the lap should build. The map and audit are this skill's own work; how deep to look and how the directions are devised have their own homes ([`spec-research-problem`](../spec-research-problem/SKILL.md), [`spec-ideate-directions`](../spec-ideate-directions/SKILL.md)).

## Edges

| Field | Value |
|---|---|
| In | The flow or feature, its code surface, `documentation/DOC_APP_VISION.md`, the precedent rubric |
| Out | Map of the current flow and findings, as a research note; the chosen direction written into the brief or plan |
| Calls | always → [`spec-research-problem`](../spec-research-problem/SKILL.md) (the map is its rung 2; "like other apps" is its rung 4), then [`spec-ideate-directions`](../spec-ideate-directions/SKILL.md) · to simplify → [`references/challenge.md`](references/challenge.md) · to judge alignment with common practice → [`references/standards-align.md`](references/standards-align.md) (uses [`loop-plan/references/precedent-rubric.md`](../loop-plan/references/precedent-rubric.md)) |
| Called by | [`loop-refine`](../loop-refine/SKILL.md) (flow in question), [`loop-plan`](../loop-plan/SKILL.md) (flow grows) · owner (skill-loop D57) |
| Next | Back to the caller (owner-direct: the chosen option becomes a backlog task) |
| Owner stops | Stop list only; the direction pick is [`spec-ideate-directions`](../spec-ideate-directions/SKILL.md)'s |

## Steps

1. **Bound the target:** one flow or feature, named in user terms.
2. **Map it:** every step, state and click, plus the code surface behind each ([`references/challenge.md`](references/challenge.md) § The map). The map is the `Today's route` and `What exists` of a research note ([`spec-research-problem`](../spec-research-problem/SKILL.md), at least rung 2: the flow is in question).
3. **Audit both:** challenge lenses on the flow, code-audit lenses on the implementation (§ Flow lenses, § Code lenses), each step and finding tagged.
4. **Should it align?** When the question is "like other apps" (research rung 4), score the gap against precedent ([`references/standards-align.md`](references/standards-align.md) § Precedent scan, § Gap score). A small gap means keep, and the reason is recorded.
5. **Directions:** hand the note with the tagged findings to [`spec-ideate-directions`](../spec-ideate-directions/SKILL.md) ([`references/challenge.md`](references/challenge.md) § Directions for what a flow direction states).
6. **Record:** the single direction or the owner's pick goes into the brief or plan and the lap's `DECISIONS.md`. Owner-direct, the pick becomes a backlog task.

## Examples

**Example 1 — inside the loop**
Input: `loop-plan`: the export flow grew to four dialogs.
Output: map → findings (two dialogs only confirm) → one direction remains: one dialog with a format picker. `Built: one export dialog with a format picker. No choice because the confirm dialogs add nothing. Research rung 2.` Logged, plan updated.

## Output

```text
Simplify: <flow> · steps <before → after> · align gap <none|small|large> · directions <n> · pick <direction — why> (logged D<n> | owner)
```

## Not for

| Case | Use |
|---|---|
| Duplication across features | [`loop-plan/references/deepen-modules.md`](../loop-plan/references/deepen-modules.md) |
| Slow code | [`spec-optimize-performance`](../spec-optimize-performance/SKILL.md) |
| Industry check on a new plan | [`loop-plan/references/review-precedent.md`](../loop-plan/references/review-precedent.md) |
