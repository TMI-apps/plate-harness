---
name: spec-research-problem
description: >-
  Decides how deep to look before anything is scoped or devised, and hands over what the looking
  found: starts at the spot the request names, climbs one rung at a time (the spot, the thing, the
  ecosystem, outside the app) only on a signal, and writes a research note with what exists, its
  basis, what was not looked at and what could not be found. Use when a request, bug, tester note
  or signal must be understood before a brief, plan or options — "research this", "look into",
  "what do we already have for", "look deeper", "why do users". Not for proving a defect's cause
  (use spec-debug-runtime) or devising solutions (use spec-ideate-directions).
---

# spec-research-problem

The one home for "how deep must we look here" and for what the looking hands over. When this skill is done, the caller knows whether it has a plain defect or a problem, what the app already has, on what basis each claim rests, and what was left out, so nothing is scoped or devised on a guess. Depth is never estimated up front: start shallow and climb only on a signal. How to search inside a rung is the agent's own call.

## Edges

| Field | Value |
|---|---|
| In | The request and its evidence in the user's own words; the code at the spot; feature READMEs; `documentation/DOC_APP_VISION.md`; recorded decisions; `src/config/app-tasks.json` and its archive |
| Out | The research note (§ Output): in `BRIEF.md` § Research, at XS under `## Research` in the lap's `DECISIONS.md`, in chat when owner-direct; at rung 1 with no signal only its one-line form. Each `Could not find` line as an owner question |
| Calls | if rung 1 must reproduce a failure → [`spec-debug-runtime`](../spec-debug-runtime/SKILL.md) (to reproduce only) · if called by the owner directly and the solution is still open after the note → [`spec-ideate-directions`](../spec-ideate-directions/SKILL.md) |
| Called by | [`loop-refine`](../loop-refine/SKILL.md) (before the brief), [`loop-plan`](../loop-plan/SKILL.md) (the plan needs more than the note holds), [`spec-simplify-flow`](../spec-simplify-flow/SKILL.md) (the flow map), [`spec-ideate-directions`](../spec-ideate-directions/SKILL.md) (input missing, or the owner said "explore first") · owner |
| Next | Back to the caller |
| Owner stops | Each `Could not find` line, asked before anything is devised ([`agent-behavior` rule § How to ask](../../../.claude/rules/agent-behavior.md)); with the away switch on it parks the lap like a stop-list item |

## Steps

1. **Keep the request as given.** Copy the problem and the evidence in the user's words. A solution named in them is noted, not adopted.
2. **Rung 1 always runs** (§ Rungs). Reproduce where possible and read the code at the spot.
3. **Check the signals** (§ Signals). Each one present climbs one rung; then check again. Stop when no signal is left: never climb "to be sure", because every rung costs reads the lap pays for.
4. **Write the note** (§ Output). Every claim under `What exists` and `Today's route` names where it was seen and how often. A claim stretched from one example to all cases is an assumption and goes under `Assumptions`.
5. **Ask what could not be found.** Each `Could not find` line is a question for the owner, one at a time, before a brief or a direction rests on it. This skill asks it, not its caller: a decision card whose options are the two to four answers the evidence leaves possible, with the note field for anything else. What the outcome does not depend on stays `unknown` in the note and is not asked.
6. **Hand over** to the caller. `Kind: defect` → the fix is scoped as it stands; proving the cause comes later, in [`spec-debug-runtime`](../spec-debug-runtime/SKILL.md). `Kind: problem` with the solution open → the caller runs [`spec-ideate-directions`](../spec-ideate-directions/SKILL.md) (owner-direct: this skill does). Whoever shows the note to the owner shows the rung reached, what exists with its basis, and what was not looked at, so "look deeper" is a judgement he can make at a glance.

## Rungs

| Rung | Looks at | Stop here when | Where this repo does the looking |
|---|---|---|---|
| 1 **The spot** | The screen or action in the request: reproduce it, read the code there | The app does something other than it was built to do and the cause sits at that spot: a plain defect | Reproduction: [`spec-debug-runtime`](../spec-debug-runtime/SKILL.md) steps 1–2 only |
| 2 **The thing** | What the thing consists of for the user; the route the app offers today, start to end; what this app already has that does part of it | The cause and everything that exists sit inside this app | Feature `README.md` first, then the code path; the brief takes it as the hook map ([`grounding.md`](../loop-refine/references/grounding.md)); a flow in question is mapped per [`challenge.md`](../spec-simplify-flow/references/challenge.md) § The map |
| 3 **The ecosystem** | Sister apps, shared data, earlier decisions, the product vision, open and archived tasks on the same subject | Nothing outside this product's own world is involved | `documentation/DOC_APP_VISION.md`; decisions in READMEs and rules, their history in `documentation/DOC_DECISION_LOG.md`; `src/config/app-tasks.json` and `app-tasks-archive.json`; tables other code reads or writes ([`security` rule § Database verification](../../../.claude/rules/security.md)); a sister app this session can't open goes under `Not looked at` |
| 4 **Outside** | How the user does this work outside the app, and how other products solve it | — | Other products: [`precedent-rubric.md`](../loop-plan/references/precedent-rubric.md). The three outside looks the rules fire are done by their own files: a package for a generic subsystem ([`spec-reuse-package`](../spec-reuse-package/SKILL.md)), a design against precedent ([`review-precedent.md`](../loop-plan/references/review-precedent.md)), a vendor contract ([`research-api.md`](../loop-plan/references/research-api.md)). What only a person knows becomes a `Could not find` question |

## Signals

Each climbs one rung from where the looking stands.

- The request names a solution, not a problem: at least rung 2. Not for a decided change, where the owner already chose what to build ([`intake-check.md`](../loop-refine/references/intake-check.md) § Judge the state): his choice is the task.
- It is about not understanding or not finding something, and nothing fails: at least rung 2.
- The cause is not where it shows, or it touches something another app reads or writes: rung 3.
- Requests from different places share one cause: one rung deeper than the deepest of them.
- The thing is partly made or used outside the app: rung 4.
- A link in your own explanation has no evidence and the outcome depends on it: one rung deeper, or name it under `Assumptions`.
- The owner says "look deeper" or answers "Explore first": one rung deeper than the note reached. Already at rung 4: what is still missing is a `Could not find` question.

## Examples

**Example 1 — stops at the spot**
Input: "The sign-in button says 'Sing in'."
Output: rung 1: the label is misspelled in the one component that renders it. No signal. `Research: sign-in label — rung 1, no signal · Kind: defect`. No note.

**Example 2 — climbs to the thing**
Input: tester note "I can't find where to switch to dark mode."
Output: nothing fails and it is about not finding, so rung 2. Note: the thing is the colour mode; today's route is profile menu → icon in the footer row (seen in `src/layouts/ProfileMenu/`, one place); what exists: the cycling icon. No ecosystem or outside signal, so it stops at rung 2. `Kind: problem` → directions.

## Output

At rung 1 with no signal, one line and no note:

```text
Research: <subject> — rung 1, no signal · Kind: <defect | problem | change (a decided change)>
```

From rung 2 up, the research note:

```text
Research: <subject> (<date>)
Rung reached: <1-4>, because <the signal that was present, or absent>
Kind: defect | problem
The thing: <what it consists of for the user>            (rung 2 and up)
Today's route: <the steps the user takes now>            (rung 2 and up)
What exists: <what already does part of this, and where> (rung 2 and up)
Cause or need: <one sentence, with its evidence>
Looked at: <what was read, run or queried>
Not looked at: <what was left out, and why>
Assumptions: <claims without evidence, or stretched from one example, or "none">
Could not find: <what the outcome depends on and could not be established; each line a question for the owner, or "none">
```

The note is working material of its date. It is not a decision, it is not folded into a README or the decision log, and it is never cited later as a reason to refuse something.

## Not for

| Case | Use |
|---|---|
| Proving the cause of a failure | [`spec-debug-runtime`](../spec-debug-runtime/SKILL.md) |
| Devising how to solve the problem | [`spec-ideate-directions`](../spec-ideate-directions/SKILL.md) |
| Loading repo context for a new session | [`spec-load-context`](../spec-load-context/SKILL.md) |
| Re-checking what a brief states about the repo | [`claim-check.md`](../loop-refine/references/claim-check.md) |
