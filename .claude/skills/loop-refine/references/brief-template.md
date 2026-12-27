# `BRIEF.md` template

Path: `documentation/jobs/temp_job_<slug>/BRIEF.md` (on the lap's branch). Written by `loop-refine` and read by every later stage. Not written at size XS: the brief is the `brief` row in `DECISIONS.md` ([`decisions-template.md`](decisions-template.md) § XS brief row). The owner does not read it (skill-loop D19), so write it for an agent: dense, concrete, no pedagogy.

```markdown
# Brief — <task title>

Task: <app-tasks.json title> · Lap: temp_job_<slug> · Harness: v<package.json version>

## Problem
<one sentence: who has what problem>
[Only for a problem or an outside signal (intake-check.md); delete this line for a decided change] Evidence / Workaround: <outside signal: how many, how often, source · what they do today · `unknown` where the sources don't say and the outcome doesn't depend on it>

## Research
<the research note from rung 2 up, or its one-line form at rung 1 ([`spec-research-problem`](../../spec-research-problem/SKILL.md) § Output); working material, not a decision>

## Success check
<one falsifiable sentence; loop-plan turns it into the first failing test>

## Owner test
<app | none> — <app: what the owner tries in the preview | none: why nothing shows in the app (rules, skills, settings, tooling, docs)>

## In scope
- <smallest set of capabilities that counts as done>

## Out of scope
- Will NOT do: <capability> — deferred | excluded
- Will NOT touch: <existing behavior> — stays unchanged

## Edges
| Feature area | Loop today | Hook point | Ride / new |
|---|---|---|---|
| <feature or shared area> | <trigger → path → outcome, or Not found, or Assumption — unverified: …> | <where this attaches> | ride / new — <why> |

Overrun rule (skill-loop D51): a diff that touches a feature area **not** in this table stops the lap.

## Foundation signals
- <debt-signals.md id> · <where> · <what> → <in this lap | Foundation task at ship>
- Absorbed: <open `Foundation:` task titles pulled into this lap, or none>

## Size
<XS | S | M> — <edges touched + cleanup a clean implementation needs>.
Cut into laps: <none | outcome <id>: follow-up task titles added to the backlog ([`outcome-slices.md`](outcome-slices.md))>

## Requirements
<only when size M and the work spans roles or journeys: stories, acceptance, transition table — references/requirements.md>

## Decisions
<pointer: DECISIONS.md rows D1…Dn; recorded-decision conflicts resolved>
Claim check: <n confirmed · n refuted · n unverifiable [· inline (subagent failed)] | none to check>
```

**Unverified claims** ([`claim-check.md`](claim-check.md)): a claim the fresh-eyes check could not verify stays where it is, prefixed `Assumption — unverified:`. It is not a fact to build on until `loop-plan` has read that code itself.

**Restatement line** (posted in chat at the end of Stop 1, no wait):

```text
Building: <in scope, one line>. Not: <top non-goal>. Size: <XS|S|M>.
```
