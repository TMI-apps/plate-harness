---
name: loop-refine
description: >-
  Turns the top backlog task — feature, bug, or Stop 2 feedback — into an agent-facing BRIEF.md:
  problem, success check, in / out of scope, touched edges, and a size estimate (XS / S / M,
  larger work cut into laps). Drafts silently from the task, app vision, feature READMEs and
  code, asks the owner only per the agent-behavior stop list, and ends Stop 1 with a one-line
  restatement. Use when loop-backlog has picked a task, after a Change verdict, or whenever a
  request must be scoped before planning — "refine this", "scope it", "what exactly do we build".
  Not for writing the build plan (use loop-plan) or for choosing which task is next (use loop-backlog).
---

# loop-refine

Second half of **Stop 1**. When this skill is done, the brief (`BRIEF.md`, or at XS the `brief` row in `DECISIONS.md`) describes exactly what the lap builds and where it stops, every product choice is either derived or answered, and the owner has seen a single restatement line. The brief is for the agent, not the owner (skill-loop D19).

## Edges

| Field | Value |
|---|---|
| In | Top task in `src/config/app-tasks.json`; `documentation/DOC_APP_VISION.md`; feature READMEs and code of the touched areas; rules; owner feedback (Change verdict) |
| Out | `documentation/jobs/temp_job_<slug>/BRIEF.md` ([`references/brief-template.md`](references/brief-template.md)), or at XS the `brief` row in `DECISIONS.md` (§ XS lane); lap `DECISIONS.md` ([`references/decisions-template.md`](references/decisions-template.md)); follow-up backlog tasks when the work is cut into laps |
| Calls | By condition, § Conditions: [`spec-load-context`](../spec-load-context/SKILL.md), [`spec-check-layer`](../spec-check-layer/SKILL.md), [`spec-simplify-flow`](../spec-simplify-flow/SKILL.md), [`spec-ideate-directions`](../spec-ideate-directions/SKILL.md) and the reference files · always → [`spec-research-problem`](../spec-research-problem/SKILL.md) (step 2) · always → [`references/progress-list.md`](references/progress-list.md), [`references/ready-check.md`](references/ready-check.md) · when done → [`loop-plan`](../loop-plan/SKILL.md) |
| Called by | [`router`](../router/SKILL.md), [`loop-backlog`](../loop-backlog/SKILL.md), [`loop-orchestrate`](../loop-orchestrate/SKILL.md) |
| Next | [`loop-plan`](../loop-plan/SKILL.md) |
| Owner stops | Stop list only ([`agent-behavior` rule § When to ask](../../../.claude/rules/agent-behavior.md)), asked per [`references/asking.md`](references/asking.md) |

## Steps

A file in § Conditions is opened only when its condition holds.

1. **Open the lap.** Derive `<slug>` (kebab-case) from the task title. Create the lap branch per [`git-workflow` rule § Mode-aware branch gate](../../../.claude/rules/git-workflow.md) (one lap = one branch, skill-loop D45), then `documentation/jobs/temp_job_<slug>/` on it. Read the task; for a Change verdict, the feedback is the task. Start the progress list ([`references/progress-list.md`](references/progress-list.md)).
2. **Research before the brief.** First the one-piece check and the request's state (§ Conditions: [`one-piece.md`](references/one-piece.md), [`intake-check.md`](references/intake-check.md) § Judge the state), because research needs the chosen piece and its state. Then run [`spec-research-problem`](../spec-research-problem/SKILL.md): it decides how far to read (the spot always, further only on a signal), asks its `Could not find` lines and hands over the research note. Apart from the rungs, always read what is already decided: recorded decisions live in the touched features' READMEs, the vision and the rules (skill-loop D48). Note each [debt signal](../loop-plan/references/debt-signals.md) you meet. Then run the other request checks in § Conditions, in their order, and make a first size call with [`complexity-rubric.md`](../loop-plan/references/complexity-rubric.md): it picks the lane, and step 8 confirms it (xs-fast-lane D3).
3. **Bugs:** research rung 1 reproduced it (`Kind: defect`); pin the failing behavior only. The fix depth (patch, refactor, redesign) sets the size like any other work (skill-loop D27).
4. **Draft the brief silently** (XS: the `brief` row, § XS lane): problem, success check, owner test (`app` when the owner can try the change in the preview; `none` for rules, skills, settings, tooling or docs with nothing to see in the app), in scope, out of scope (will NOT do / will NOT touch), the edges table, and generality (clear winner unless a second consumer is named).
5. **Find the open questions.** Check each choice in the draft against the stop list. A conflict with a recorded decision is the most important one to catch: flag it with proposed resolutions (skill-loop D3). Log clear winners in `DECISIONS.md` after naming the alternatives ([`loop-plan/references/fork-checklist.md`](../loop-plan/references/fork-checklist.md)).
6. **Ask, one at a time,** only what can't be derived and is on the stop list ([`agent-behavior` rule § When to ask](../../../.claude/rules/agent-behavior.md)), per [`references/asking.md`](references/asking.md). Update the brief and the ledger after each answer.
7. **Check the claims.** XS: self-check, § XS lane. S / M: send every checkable claim the brief makes about the repo (§ Edges `Loop today`, absence claims, named paths, Foundation signals) to a read-only subagent that never saw the conversation; correct refuted claims and label unverifiable ones as assumptions ([`references/claim-check.md`](references/claim-check.md)). (compound-engineering-adoption D4–D6) Reading the files yourself does not replace it. Skip only when the brief makes no checkable claim.
8. **Size it:** XS / S / M from the edges touched plus the refactor a clean implementation needs (skill-loop D12). XS that no longer holds: § XS lane. Larger than M is cut into laps (§ Conditions).
9. **Ready check, restate, hand off.** Read the written brief and the lap's decisions once as a whole: complete, consistent, focused, usable by planning, alternatives named, reference parity ([`references/ready-check.md`](references/ready-check.md)). Fix in place what keeps settled intent, and ask only when a fix would choose behavior or scope. Post the restatement line (no wait). If the owner corrects it, update the brief, rerun the failed checks and restate. Then run [`loop-plan`](../loop-plan/SKILL.md).

## Conditions

| Step | When | Open |
|---|---|---|
| 2 | Repo context is missing | [`spec-load-context`](../spec-load-context/SKILL.md) |
| 2 | The work attaches to or sits beside an existing feature, flow or data (any row in the edges table) | [`references/grounding.md`](references/grounding.md) (hook map, verify before you state, ride vs new, non-goals) |
| 2 | An open `Foundation:` task covers an area in the edges and the size stays ≤ M | Pull it into the lap ([`debt-signals.md`](../loop-plan/references/debt-signals.md)) |
| 2 | The vision is still `DRAFT` and the task changes product meaning | Note `vision-deferred`; keep the perimeter minimal |
| 2 | The request bundles outcomes the owner could judge apart | [`references/one-piece.md`](references/one-piece.md): ask which one this lap owns, before drafting |
| 2 | Every request, after the one-piece check | [`references/intake-check.md`](references/intake-check.md) § Judge the state. A decided change skips the rest; a problem or someone else's signal takes who has it, today's workaround and the evidence from the research note, with `unknown` rather than a guess |
| 2 | The request is a problem or an outside signal, so the solution is open | [`spec-ideate-directions`](../spec-ideate-directions/SKILL.md): the owner's pick, or the single remaining direction, is the brief's In scope |
| 2 | The request changes existing behavior (`architecture` rule § Layer consistency) | [`spec-check-layer`](../spec-check-layer/SKILL.md) |
| 2 | The user flow itself is in question | [`spec-simplify-flow`](../spec-simplify-flow/SKILL.md) |
| 4 | Size ≥ M and the work spans roles or journeys | [`references/requirements.md`](references/requirements.md) |
| 8 | The work is larger than M | [`references/outcome-slices.md`](references/outcome-slices.md): this lap takes the first slice, the rest become backlog tasks right after the top task (skill-loop D44) |

## XS lane

The one-piece, intake and ready checks still run at XS; only the ceremony shrinks (xs-fast-lane D1).

- **Research (step 2):** the spot only (rung 1) and no note: `Research: rung 1, no signal` in the `brief` row's notes. A signal still climbs; a note from rung 2 up goes under `## Research` in `DECISIONS.md` (research-ideate D4).
- **Brief (step 4):** no `BRIEF.md`. The brief is the restatement line plus one `brief` row in the lap's `DECISIONS.md` ([`references/decisions-template.md`](references/decisions-template.md) § XS brief row): in scope, top non-goal, success check, owner test, the edge. Product choices still get their own rows (step 5).
- **Claims (step 7):** no subagent. Open each path or behavior the row names and confirm it yourself; label what you couldn't confirm `Assumption — unverified:`.
- **Plan:** `loop-plan` writes the XS plan as `## Plan` in the same `DECISIONS.md` (xs-fast-lane D2).
- **Growing:** when step 8, `loop-plan` step 7 or a `loop-build` overrun puts the lap above XS, write `BRIEF.md` from the row and run the skipped steps before going on.

## Examples

**Example 1 — sharp request, no questions**
Input: top task "Show the user's avatar in the top bar". The profile feature README already defines the avatar source, and the top bar is in `layouts/`.
Output: brief with edges `profile` (ride) and `layouts` (ride), claim check `2 confirmed`, size S (two feature areas), no questions. Chat: `Building: avatar in the top bar from the existing profile image. Not: avatar upload. Size: S.`

**Example 2 — conflict with a recorded decision**
Input: "Let guests save drafts". The `drafts` README records "drafts require an account (owner, v0.40.0)".
Output: one question: keep the account requirement and prompt sign-up, store guest drafts locally, or reverse the decision and store them server-side. Each option states its consequences. Once answered, the brief and the ledger record it, and `loop-build` later updates the `drafts` README line.

**Example 3 — XS lane**
Input: top task "Fix the typo in the sign-in button label". One component in `auth`, no product choice.
Output: no `BRIEF.md`; `DECISIONS.md` with the `brief` row (success check: the button reads "Sign in"; owner test: app; edge: `auth` ride) and the label path confirmed by opening it. Chat: `Building: fix the sign-in button label. Not: other auth copy. Size: XS.`

## Output

At XS: the `brief` row in `DECISIONS.md` (§ XS lane) and the chat line. Otherwise: `BRIEF.md` per [`references/brief-template.md`](references/brief-template.md) (including its `## Research` section and `Claim check:` line), the lap `DECISIONS.md`, and one chat line:

```text
Building: <in scope>. Not: <top non-goal>. Size: <XS|S|M>.
```

## Not for

| Case | Use |
|---|---|
| Choosing or reordering the next task | [`loop-backlog`](../loop-backlog/SKILL.md) |
| How to build it: phases, files, tests | [`loop-plan`](../loop-plan/SKILL.md) |
| Root-causing a bug beyond reproduction | [`spec-debug-runtime`](../spec-debug-runtime/SKILL.md) |
| How deep to look, or devising how to solve an open problem | [`spec-research-problem`](../spec-research-problem/SKILL.md), [`spec-ideate-directions`](../spec-ideate-directions/SKILL.md) |
| Questions with no repo change ("how does X work?") | Answer directly; not a lap (skill-loop D54) |
