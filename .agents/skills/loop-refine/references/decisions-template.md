# DECISIONS.md template (lap ledger)

Scratch ledger for one lap, on the lap's branch. Before merge, `loop-build` folds each Closed row into the home it governs — the feature `README.md`, `documentation/DOC_APP_VISION.md`, or a rule — so later laps find it there (D48). The lap ledger itself is not the durable record.

Path: `documentation/jobs/temp_job_<name>/DECISIONS.md`

Create this file only when the first product decision is logged (asked tie **or** clear-winner log), or at size XS, where it opens with the `brief` row (§ XS brief row). Do **not** create an empty stub.

```markdown
# Decisions — <job name>

Job: `temp_job_<name>`
Updated: <ISO date>

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | <short topic> | closed | <picked option / clear-winner label> | loop-refine \| loop-plan \| loop-build | <one line> |

## Open

| id | topic | status | options briefly | blocked phase |
|----|-------|--------|-----------------|---------------|
| D2 | <short topic> | open | A / B / … | refine \| plan \| build |

## Log

- <ISO datetime> — D1 closed via <loop-refine|loop-plan|loop-build> (<asked|clear-winner|agent-pick>)
```

### XS brief row

At size XS the lap has no `BRIEF.md`; the brief is the first Closed row (xs-fast-lane D1). Product choices follow as their own rows.

```markdown
| D1 | brief | closed | Building: <in scope>. Not: <top non-goal>. Size: XS. | loop-refine | Success check: <one falsifiable sentence> · Owner test: <app: what to try | none: why> · Edge: <feature area> — <ride / new> · Research: rung 1, no signal |
```

`loop-plan` appends the XS plan under the tables, as `BRIEF.md` § Plan holds it at S (xs-fast-lane D2):

```markdown
## Plan

Acceptance test: <path or manual script>
1. <step> — gate: <tooling gate list items>
```

### Field rules

- **id** — stable `D1`, `D2`, … never reuse. Outside the lap, cite it as [`DOC_DECISION_LOG.md`](../../../../documentation/DOC_DECISION_LOG.md) says (job key + id); `loop-ship` copies the closed rows there.
- **status** — `open` | `closed`.
- **source** — which loop skill wrote the row (`loop-refine` | `loop-plan` | `loop-build`). With the away switch on (`agent-behavior` § When to ask), ties close as `agent-pick`; stop-list items park the lap as an Open row until the owner answers.
- **Anti-dup** — before asking, scan **Closed** + **Open**; skip any topic already decided or currently open awaiting answer.
- **Clear winner** — append to **Closed** with note `clear-winner`; do not ask.
- **Alternatives** — a row names the alternatives that were weighed, by label (`considered: A, B`), which shows the enumeration happened. It gives the reason for the choice, never a verdict on the others: no row says an alternative "cannot" or "must not" be done, and no row is cited later as a reason to refuse one. For directions only the owner's pick and his words are recorded ([`directions-card.md`](../../spec-ideate-directions/references/directions-card.md) § What is recorded) (research-ideate D7).
- **Tie** — add **Open** row, ask once ([`asking.md`](asking.md)), then move to **Closed**.
- **Fold before merge** — each Closed row that governs future work is written into its home (feature `README.md`, vision, or rule) by `loop-build`; the PR diff then shows the decision lines `loop-verdict` lists for the owner.
