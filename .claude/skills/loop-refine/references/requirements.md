# Requirements depth

Read when size ≥ M and the work spans roles or user journeys (skill-loop D18). Below that, the success check and the perimeter are enough. Ask only per `agent-behavior` § When to ask, using [`asking.md`](asking.md); otherwise follow the codebase and log the choice.

## What goes into `BRIEF.md` § Requirements

- **One story per role** the change touches (for example unauthenticated, signed-in, admin), each with its acceptance: happy path, error and edge cases, loading and empty states.
- **A transition table** (state · trigger · next state · on error) when the change adds or alters navigation or state. Cover the entry states (signed out, signed in, expired session, deep link) and the awkward moments (leaving mid-action, session expiry, refresh mid-flow, network loss). A missing transition is a gap; ask about it only when the codebase has no precedent and the answer changes what users see.
- **What already satisfies the stories** in `src/features/`, `src/shared/` and `src/components/common/`, recorded in the brief's edges ([`grounding.md`](grounding.md) § Ride vs new).

The bar: the expected behavior can be described with concrete examples.

## Follow the codebase, or ask

| Follow the codebase, don't ask | Ask only if no precedent and on the stop list |
|---|---|
| Design tokens, kit components, state and error patterns, file structure, naming | Business rules, scope, new interaction patterns, journey decisions, data / cost / dependency choices |

An external API goes through [`loop-plan/references/research-api.md`](../../loop-plan/references/research-api.md). A database or other irreversible change is a stop-list item. Other risks (breaking changes, impact on existing behavior, how it can be tested on the PR preview) are recorded in the brief and counted in the size.
