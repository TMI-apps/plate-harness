# Fork checklist

Used by [`loop-refine`](../../loop-refine/SKILL.md) and [`loop-plan`](../SKILL.md) before any product, scope, or architecture-boundary choice is written into the brief or the plan. **When** to ask is `agent-behavior` § When to ask; **how** is [`loop-refine/references/asking.md`](../../loop-refine/references/asking.md). Ledger: [`loop-refine/references/decisions-template.md`](../../loop-refine/references/decisions-template.md).

## When a fork exists

A **fork** exists when **any** of these is true for a topic **not** already decided — in the lap's `DECISIONS.md` (Closed or Open) or in a recorded decision (feature README, vision, rule):

| Cue | Examples |
|-----|----------|
| **Scope meaning** | What counts as v1; in vs out; success criteria that change UX |
| **Non-goals** | Capability a reasonable person might assume is included |
| **Neighbor absorption** | Ride existing loop vs new path; which feature owns the data |
| **User-visible behavior** | Which outcome, error, or empty state the user sees |
| **Architecture boundary** | Feature split, layer ownership, sync vs async user-visible contract — when the choice changes product feel, coupling, or what neighbors are touched |
| **Generality** | Composition vs feature module vs rewirable port — how reusable vs specific this capability is (see § Generality). The level name is not permission to encode the caller in an identifier. |
| **About to write it down** | Phase/step text would pick A over B as if decided |

**Not a fork** (decide or route elsewhere):

| Cue | Owner |
|-----|--------|
| How to solve a problem whose solution is open (which direction removes the cause) | [`spec-ideate-directions`](../../spec-ideate-directions/SKILL.md) devises the directions and returns one direction or the owner's pick; nothing is enumerated here |
| Concrete API example, schema field list, RLS policy text | Plan detail — write it; data / irreversible shapes are stop-list items |
| Industry “is this standard?” | [`review-precedent.md`](review-precedent.md) |
| Package/pattern reuse vs custom (library search) | [`spec-reuse-package`](../../spec-reuse-package/SKILL.md) — a new dependency is a stop-list item |
| Helper extract / copy counts | `.claude/rules/code-style.md` § Naming — not this cue |
| Stack/feature replaceability scores after a folder exists | [`deepen-modules.md`](deepen-modules.md) § Replaceability |
| Pure code mechanism with **no** product/scope/boundary effect (local refactor shape) | Agent decides — still prefer a one-line note in plan Notes if non-obvious. **Names** are not a product fork: `.claude/rules/code-style.md` § Naming |

### Generality (composition vs rewirable)

**SSOT for this fork.** Run the checklist on this topic before the brief or the plan assumes a platform or a one-off. Do not silently over-build or under-build.

**Modularity is the default; speculative platforms are not.** Every level below uses composition and a narrow replaceable boundary from the first implementation. Identifier names and copy counts: `.claude/rules/code-style.md` § Naming. The fork decides how much product-specific extension machinery to build, not whether the code is modular.

**Three levels** (later options add stronger product extension machinery):

| Level | Meaning | When |
|-------|---------|------|
| **Composition** | One contextual composition for the known job, built from generic primitives; caller details stay in props, the caller, or a thin wrapper. This level does not name the identifier after that caller. | Default when only one consumer is known now |
| **Feature** | One bounded domain with a public API (checkout start/confirm/fail); thin UIs call it | The work is a domain even with one screen |
| **Rewirable** | Ports for “what is bought / how paid / what success means” so other products plug in | ≥2 product kinds are **in scope now**, or the owner picks future expansion *and* names the second consumer |

**Default:** modular and composable enough to replace or reuse from day one; specific enough to ship the known job. Do not add speculative ports, plugin registries, or unused hooks until a second real consumer exists or is a Closed row. Reuse an established generic primitive immediately; do not wait for duplicate contextual implementations.

| Situation | Classify |
|-----------|----------|
| One known use; second use is a guess | **Clear-winner → composition** (or **feature** if it is already a domain), using generic primitives and a replaceable boundary. Log deferred extension machinery as a non-goal. Do **not** ask. |
| Two known uses, same verbs | **Clear-winner → feature** (one public API, two thin UIs) unless product kinds differ |
| Two known uses, different verbs | **Tie or clear-winner → split features**; share only what both need. Ask if which concepts belong together is Pareto-fair |
| Owner wants a platform “just in case” | **Ask** — composition (least code now) vs rewirable (reuse later), each with what it costs |

Guessed future use stays a **deferred non-goal** in `DECISIONS.md`. Do not code the unused hook.

**Not this cue:** npm/package reuse (`spec-reuse-package`); extracting a shared helper from repeated business logic (`code-style` § Naming, [`deepen-modules.md`](deepen-modules.md)); scoring how hard a shipped feature is to swap ([`deepen-modules.md`](deepen-modules.md) § Replaceability).

### Mandatory fork checklist (before locking)

Before treating an approach as decided in `loop-refine` or `loop-plan`, run this checklist **out loud in the work** (chat and/or ledger):

1. **Name the topic** in one line (what is being chosen).
2. **Enumerate ≥2 viable options** *or* state why only one option exists after looking as far as [`spec-research-problem`](../../spec-research-problem/SKILL.md) says (no signal left).
3. **Classify:**
   - **Tie** (options that each win on something different, **or** a choice the owner owns — placement, preference, what counts as in). Owner-owned includes a choice the owner would see in the app (look, format), even when it sounds technical: their preference can't be derived from the code, so no option dominates unless the vision or a recorded decision settles it. Example: a static file vs an app route for a page (harness-overview-page D1 → D12; refine-alternatives-check D1). → **ask** one question ([`loop-refine/references/asking.md`](../../loop-refine/references/asking.md)) → then Closed. With the away switch on: agent-pick per § Tie resolution, log, continue.
   - **Clear winner** (one option dominates after enumeration) → **log** Closed as `clear-winner` — **no** ask. Do **not** skip the enumeration step.
   - **Precedent-only** → [`review-precedent.md`](review-precedent.md).
4. **Anti-dup:** if the topic is already Closed/Open in `DECISIONS.md` or recorded in a README / vision / rule → skip (a contradiction with a recorded decision is a conflict, not a fork — stop list).
5. **Resume the same step** — ask → write ledger → continue (do not jump ahead).

**Anti-pattern:** Invent one approach, call it clear-winner, never name alternatives. That is a silent lock — forbidden. Naming them shows the enumeration happened; the row passes no verdict on them ([`decisions-template.md`](../../loop-refine/references/decisions-template.md) § Field rules).

**Scale:** at size **M**, before building: `DECISIONS.md` lists every product/scope lock from the plan as a Closed row (asked or clear-winner), **or** one Closed row stating `no product forks — <reason>`.

## Sizing test (mechanisms nobody asked for)

Apply it to every mechanism the plan would add that the request did not ask for: a guard, a retry, a recovery path, a mode, a fallback, an extra state. The "no speculative platforms" default above covers seams and abstractions; this covers safeguards. Adopted from Compound Engineering's sizing test (v3.38.2) (lesson-refresh-sizing D5, D6).

Build it only when at least one holds:

1. **A contract requires it:** a recorded decision, a rule, an API or a test the code must keep.
2. **Harm lands before anyone catches it:** start from how the result is used and who finds out when it fails. A note asking a person to avoid the failure does not count as catching it.
3. **Adding it later is expensive:** stored data, a shared interface, money or security.

- **Fails the test:** don't build it. Log a Closed row in `DECISIONS.md`: `considered, not built`, with the reason and what would change the call.
- **Unsure whether it holds:** build it; uncertainty resolves toward building. Uncertainty means you can't rule out the harm in criterion 2; it doesn't override the reductive strategy (`.claude/rules/debugging.md`) for code nobody needs.
- **Never trims what was asked for:** a safeguard that would narrow requested behavior is a scope fork (§ When a fork exists) for the owner, asked per [`asking.md`](../../loop-refine/references/asking.md), never a silent trim; with the away switch on it parks the lap like a stop-list item.

Findings from research, reviews and subagents that propose a new safeguard are claims judged by the same test.

## Tie resolution (away switch)

With the away switch on (`agent-behavior` § When to ask), the agent answers true ties itself. Apply in order; stop at the first that decides.

1. Explicit constraints already in this thread (user text beats inference).
2. Filled `documentation/DOC_APP_VISION.md` (skip if `DRAFT`).
3. Ride the existing neighbor loop unless greenfield has a repo-grounded reason it cannot absorb the work ([`loop-refine/references/grounding.md`](../../loop-refine/references/grounding.md) § Ride vs new).
4. Smallest v1 perimeter that is user-testable (among directions: the floor).
5. Among what remains: if the fork changes what users see or feel → the option that matches the live neighbor surfaces; otherwise the option most consistent with the existing code, then the one with the least code.
6. Still tied → first remaining option; notes must say `tie-break: first remaining`.

**Doubtful premise:** when the options all rest on an assumption that thread text, the vision or the repo puts in doubt, weigh the alternative that drops it as one more option ([`spec-ideate-directions`](../../spec-ideate-directions/SKILL.md) step 7; when the owner picks it: [`asking.md`](../../loop-refine/references/asking.md) § Challenging the premise). If it wins, reopen the row it overturns and redo that step's checklist.

**Each agent pick is logged** as a Closed row marked `agent-pick`, with the options weighed and the reason. Stop-list items are not auto-picked: they park the lap until the owner answers (skill-loop D46).

