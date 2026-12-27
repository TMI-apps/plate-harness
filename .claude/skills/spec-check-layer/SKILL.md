---
name: spec-check-layer
description: >-
  Checks the assumption behind a request to change existing behavior, and catches workarounds:
  traces how the system really works, then compares the request or the diff against the
  workaround shapes (special-case flag, parallel path, symptom tuning, disconnected patch,
  instance-encoded naming, growing scope, "for now" comments). A confirmed workaround is replaced
  by the structural fix; only a fix too big for the lap becomes an owner choice. Use when the architecture
  rule's layer-consistency trigger fires — "just add", "only for this case", a first-of-a-kind
  instance, behavior by analogy — or when the agent's own diff starts to look like a workaround.
  Not for industry precedent (loop-plan review-precedent) or naming rules (code-style § Naming).
---

# spec-check-layer

When this skill is done, the request's assumption about the system is verified or corrected, and no workaround is built silently: either the structural path is planned, or the owner chose the workaround knowingly. The trigger and core reflex live in `.claude/rules/architecture.md` § Layer consistency (skill-loop D33, D56); this skill holds the rubric and the alert.

Catch what the owner can't see, not trade-offs they already flagged.

## Edges

| Field | Value |
|---|---|
| In | The request or diff, the code path it touches, `architecture` rule § Layer consistency |
| Out | A one-beat layer check; when a shape clears the severity filter, the structural fix in the brief or plan, or, when it won't fit the lap, the **WARNING, WORKAROUND** alert ([`references/alert-template.md`](references/alert-template.md)) and the owner's pick |
| Calls | always → [`references/workaround-shapes.md`](references/workaround-shapes.md) · if the structural fix exceeds size M → [`references/alert-template.md`](references/alert-template.md) |
| Called by | [`loop-refine`](../loop-refine/SKILL.md) (request changes existing behavior), [`loop-build`](../loop-build/SKILL.md) (diff looks like a workaround) · owner (skill-loop D57) |
| Next | Back to the caller |
| Owner stops | Only a structural fix that would push the lap above size M (stop list: patch on top) |

## Steps

1. **Verify the assumption:** take the real behavior behind the request from the lap's research note (`What exists`, `Today's route`). Without a note, trace the spot yourself: that is rung 1 of [`spec-research-problem`](../spec-research-problem/SKILL.md), and whether to look further is decided there, not here.
2. **Naming first:** a new or copied symbol follows `code-style` § Naming. No one-off skip.
3. **Match the shapes** in [`references/workaround-shapes.md`](references/workaround-shapes.md) (request-side cues and implementation-side shapes).
4. **Severity filter:** skip a genuinely one-off exception with no recurring cost. Otherwise go to step 5.
5. **Structural fix by default** (debt-triggers D4). When it fits the lap (size stays ≤ M), put it into the brief or plan, record the choice, and continue without asking. Only when it would push the lap above M, post the alert from [`references/alert-template.md`](references/alert-template.md) for the owner's pick (stop list: patch on top); a chosen workaround becomes a `Foundation:` task ([`loop-plan/references/debt-signals.md`](../loop-plan/references/debt-signals.md)).
6. **With the precedent review:** when both apply, this check runs first (it is cheaper); a structural fix that changes UX or API contracts gets the precedent review in `loop-plan` before it is built ([`router/references/tiebreaks.md`](../router/references/tiebreaks.md)).

## Examples

**Example 1**
Input: "just add a 'premium' flag to this one button".
Output: the trace shows entitlements already live in `features/billing`. Shape: special-case flag. The structural fix (ride billing's entitlement check) fits the lap, so it goes into the brief without asking (debt-triggers D4); the hard-coded flag is logged as the rejected workaround.

## Output

```text
Layer check: assumption <verified | corrected: …> · shape <none | #n name> · result <clear | structural fix taken | WARNING, WORKAROUND → owner pick (fix exceeds M)>
```

## Not for

| Case | Use |
|---|---|
| Is this design industry-standard? | [`loop-plan/references/review-precedent.md`](../loop-plan/references/review-precedent.md) |
| Code already in the wrong layer | [`loop-plan/references/semantic-placement.md`](../loop-plan/references/semantic-placement.md) |
| A package instead of custom code | [`spec-reuse-package`](../spec-reuse-package/SKILL.md) |
| How to name a symbol, when a copy must be extracted | `code-style` rule § Naming (this skill only stops when that rule is broken) |
