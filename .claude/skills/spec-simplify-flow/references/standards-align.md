# Standards align — should we, and how

Read by [`spec-simplify-flow`](../SKILL.md) § Steps 4, which is the procedure, when the question is whether an existing product, feature or component should look more like common practice. Inside the loop only the stop list stops the work. No product code is edited from here.

This is on demand, for a named existing scope. The proactive industry check on a plan before new work is [`loop-plan/references/review-precedent.md`](../../loop-plan/references/review-precedent.md). When workaround cues appear, run [`spec-check-layer`](../../spec-check-layer/SKILL.md) first. A scope already waived, and unchanged since, is skipped with a one-line reminder.

## Scope and map

State the unit (product, feature or component), a short in / out list, and the capability in market terms (CRUD list, OAuth connect, settings, onboarding). Map the user steps and surfaces, the contracts (routes, APIs, persistence), and the custom or odd bits.

## Precedent scan

Use the rubric in [`loop-plan/references/precedent-rubric.md`](../../loop-plan/references/precedent-rubric.md); do not copy it here. Name 1–3 external precedents (not "we already do it in this repo"), pick only the relevant dimensions, and for each: ours, common practice, the cost of diverging.

## Gap score

| Factor | Favors Stay | Favors Align |
|--------|-------------|--------------|
| User surprise | Power users only | First-session confusion |
| Agent / hire tax | Rare path | Touched often by agents and developers |
| Compound cost | Isolated | Blocks the next features |
| Precedent strength | Niche, no clear norm | Strong mainstream shape |
| Switch cost | Big rewrite, breaks contracts | Small cuts, a rename, a reshaped UX |

Overall label: `Stay` (product-specific is fine; record why) · `Align-lite` (small UX or API moves) · `Align-hard` (rebuild to the mainstream pattern) · `Mixed` (align some dimensions, waive others). Default bias: **align**, unless a hard constraint or a recorded product edge applies. `Stay` ends here; the reason goes to the lap's `DECISIONS.md` (owner-direct: chat), so a later waiver check can find it.

## How

The directions come from [`spec-ideate-directions`](../../spec-ideate-directions/SKILL.md) ([`challenge.md`](challenge.md) § Directions); no second taxonomy. The precedent scan is the outside look (rung 4) of [`spec-research-problem`](../../spec-research-problem/SKILL.md); the gap table and the label go along in its note as constraints.

| Unit | Route |
|---|---|
| Component | Simplify the code, plus design tokens where the gap is visual |
| Feature | Simplify flow and code |
| Cross-feature or product | Align per surface first; remaining duplication → [`loop-plan/references/deepen-modules.md`](../../loop-plan/references/deepen-modules.md); product-wide journeys → `loop-refine` |

A direction that changes contracts gets a precedent review in `loop-plan` afterwards.
