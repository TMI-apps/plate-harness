---
name: loop-check
description: >-
  Audits the lap's built change before it ships, at a depth set by the lap's size: the acceptance
  test and the tooling gate list always; read-only rule subagents (code-style only at XS, the
  rules the diff touches at S, every relevant rule at M), a plan-compliance pass, a UI component
  lens and, at size M, the parallel lens review. Fixes contract findings by handing blockers back to
  loop-build, then writes the check summary that Stop 2 shows the owner; an owner-direct review
  (gate mode) instead applies sure small fixes in the same turn and turns the rest into tasks. Use when loop-build has
  finished, before any commit or PR of loop work, or when the owner asks to "check", "validate" or "audit"
  a diff. Not for plan critique (loop-plan runs that) or for shipping (use loop-ship).
---

# loop-check

When this skill is done, the change has passed every check the repo can run, and its findings have been fixed or recorded. The check summary tells the owner at Stop 2 exactly what was verified and what wasn't.

## Edges

| Field | Value |
|---|---|
| In | Lap branch diff against its base, plan + Review contract + Amendments, lap `DECISIONS.md`, rules |
| Out | `impl`: fixes (via `loop-build`) and the check summary for Stop 2 (§ Output); `gate`: applied XS fixes, backlog tasks, questions and the gate summary (step 5, § Output) |
| Calls | always → [`references/rule-audit.md`](references/rule-audit.md) (mode `impl`, or `gate` when there's no plan) · always → [`references/greenfield-sweep.md`](references/greenfield-sweep.md) · if UI components were added or changed → [`references/component-lens.md`](references/component-lens.md) · if a heavy operation is involved (`architecture` rule § Performance cost risk) → [`spec-optimize-performance`](../spec-optimize-performance/SKILL.md) · `impl` with blocking findings → [`loop-build`](../loop-build/SKILL.md) · `impl` clean → [`loop-ship`](../loop-ship/SKILL.md) · `gate` → none (ends at the gate summary) |
| Called by | [`router`](../router/SKILL.md), [`loop-build`](../loop-build/SKILL.md) |
| Next | [`loop-ship`](../loop-ship/SKILL.md) (`impl`); none (`gate`) |
| Owner stops | None, unless resolving a finding hits the stop list ([`agent-behavior` rule § When to ask](../../../.claude/rules/agent-behavior.md)) |

## Steps

1. **Scope.** Diff of the lap branch against its base, plus the plan and its Review contract. Pick the mode: `impl` with a plan, `gate` without one (an owner-direct check, skill-loop D57). In `impl`, read the size from the brief (XS: the `brief` row in `DECISIONS.md`, which also holds § Plan) and apply the floors in [`references/rule-audit.md`](references/rule-audit.md) § Modes; that row sets the depth of step 2.
2. **Run in one turn, at the row's depth** ([`references/rule-audit.md`](references/rule-audit.md) § Modes):
   - every size: the tooling pass (contract gate list, including the acceptance test) and the `code-style` reviewer with its naming sweep. Every reviewer gets its one rule and the diff, and returns short findings ([`references/rule-audit.md`](references/rule-audit.md) § Subagent contract);
   - XS: nothing else is spawned; the parent checks the short plan against the code and that lap decisions were folded, and runs the component lens itself on a changed UI component;
   - S: plus one read-only subagent per rule the diff touches, the plan-compliance subagent (phases against code, lap decisions folded into their homes), and the component lens on each UI component added or changed;
   - M: plus every rule plausibly relevant, and the parallel critique lenses on the implementation, reusing [`loop-plan/references/plan-review.md`](../loop-plan/references/plan-review.md) § Fan-out with the diff in place of the plan;
   - `gate`: as S, without the plan-compliance subagent (there is no plan).
3. **Synthesize** the findings ([`references/rule-audit.md`](references/rule-audit.md)).
4. **Greenfield sweep** ([`references/greenfield-sweep.md`](references/greenfield-sweep.md)) over the whole branch, every round: residue from earlier rounds is fixed now, so the owner tests the clean version.
5. **Fix.** In `impl`, `contract` Blockers and Warnings go back to [`loop-build`](../loop-build/SKILL.md), then re-check the affected rules. `drift` and `advisory` findings aren't fixed; they're listed in the summary, where the owner can promote one through a Change verdict.
   **Gate mode** (an owner-direct review with no lap) ends in changes, not a report (review-ends-in-fixes D1):
   - a finding with one obvious fix that fits XS ([`complexity-rubric.md`](../loop-plan/references/complexity-rubric.md)) is applied in the same turn, re-run through the tooling pass and listed;
   - every other fixable finding becomes one backlog task in `src/config/app-tasks.json` (in a `loop-orchestrate` thread, report the rows to the orchestrator instead);
   - a finding that hits the stop list is asked as a decision, one at a time (`agent-behavior` rule § How to ask).

   Gate mode then skips steps 6–7: it ends with the gate summary (§ Output), and the applied fixes stay uncommitted for the owner to keep or ship.
6. **Hand-off:** no leftover debug code; debugging logs stay until the owner confirms they can go (`debugging` rule).
7. **Write the check summary** and run [`loop-ship`](../loop-ship/SKILL.md).

## Examples

**Example 1 — clean**
Input: XS lap, one component and its test changed.
Output: mode `impl`, size XS. One subagent (`code-style`), clean; tooling all green; acceptance test passing; plan and component lens checked inline. Summary `Check (impl, XS): 0 blockers · 0 warnings · verified: lint, types, tests, structure, arch, naming · not verified: in-app look on mobile`.

**Example 2 — small lap touching a migration**
Input: brief says XS, but the diff adds a migration.
Output: the floor lifts it to the S row: `code-style`, `database` and `security` subagents plus plan-compliance, not the full fan-out.

**Example 3 — naming blocker**
Input: the diff adds a third copy of date-range parsing.
Output: `code-style` § Naming F2 finding, Blocker, `contract` basis. Back to loop-build to extract it into one role-named module; re-check `code-style` and tooling; then ship.

## Output

The check summary (it goes to Stop 2):

```text
Check (<mode>, <size>): <n> blockers fixed · <n> warnings fixed · drift / advisory <n> (listed) · not audited <rules | none> · verified: <checks> · not verified: <what the owner should test>
```

In gate mode, list each applied fix and each new task in one line, then:

```text
Check (gate): fixed <n> · tasks <n> · asked <n> · verified: <checks> · not verified: <what the owner should test>
```

## Not for

| Case | Use |
|---|---|
| Critiquing a plan before building | [`loop-plan/references/plan-review.md`](../loop-plan/references/plan-review.md) |
| Commit, PR, CI | [`loop-ship`](../loop-ship/SKILL.md) |
| Industry precedent | [`loop-plan/references/review-precedent.md`](../loop-plan/references/review-precedent.md) |
