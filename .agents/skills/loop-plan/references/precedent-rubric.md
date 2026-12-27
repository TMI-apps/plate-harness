# Pattern review rubric (reference)

Bundled reference for [`review-precedent.md`](review-precedent.md). The trigger is the `architecture` rule § Pattern risk.

Do not duplicate this file elsewhere — link here.

Compare a plan or proposal against common practice for the kind of product behavior being built, not against this repo's own rules (`loop-check` does that). The agent chooses which aspects matter for the change; there is no fixed checklist.

## Scope

| In scope | Out of scope |
|----------|----------------|
| UX, navigation, data flow, API shape, async behavior, identity, coupling, operability | Repo layout, lint, RLS, security review, performance tuning without design impact |
| Plans (`DEVELOPMENT_PLAN.md`) and pre-code proposals | Pure refactors that add no new behavioral contract |
| Naming divergence from familiar products **explicitly** | “We already do it in the codebase” without external precedent |

## Dimension pool

Classify the capability (CRUD, workflow, settings, integration, dashboard, …), name 1–3 precedents users would recognize, then compare on the dimensions that apply.

| Dimension | Questions the agent may use |
|-----------|----------------------------|
| **User mental model** | Does behavior match how users expect this category of app to work? |
| **Identity & navigation** | Can users bookmark, share, or return via stable ids/state? |
| **Presentation vs persistence** | Is what we show aligned with what we store, with an explicit contract? |
| **Composition** | Master–detail, wizard, modal, inline, dedicated surface — is the choice mainstream for this job? |
| **Async & consistency** | Loading, errors, retries, eventual consistency — industry-typical? |
| **API & integration** | REST/GraphQL/event patterns, versioning, idempotency — familiar shape? |
| **Extensibility** | Will the next feature pay a tax (heuristics, rediscovered layout rules)? |
| **Accessibility & states** | Empty, error, partial data — handled like mature products? |

Add dimensions when the plan touches them (e.g. offline, multi-tenant, real-time). **Omit** dimensions that are irrelevant — say so briefly.

## Verdict labels

| Verdict | Meaning |
|---------|---------|
| `Aligns with precedent` | Matches common practice for this capability; risks named and acceptable |
| `Acceptable product-specific` | Diverges but documented; owner accepts tradeoffs |
| `Non-standard — waiver recommended` | Material divergence without mitigation; options and a logged pick come before structural code ([`review-precedent.md`](review-precedent.md) step 6) |

## Lite pass (no full plan)

Answer in prose (3–5 sentences):

1. What capability is this?
2. What precedents apply?
3. Any material divergence from common practice?
4. Verdict — or the full review with its alert if non-standard.
