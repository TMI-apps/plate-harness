# Rule audit — modes, subagent contract, tooling pass

How [`loop-check`](../SKILL.md) audits a built change, and how [`loop-plan/references/plan-review.md`](../../loop-plan/references/plan-review.md) audits a plan. One read-only subagent per relevant rule in `.claude/rules/`, plus the tooling pass and a plan-compliance pass. Rule index: `documentation/DOC_RULES_INDEX.md`.

## Modes

| Mode | Size | When | Rule subagents | Tooling | Plan-compliance |
|---|---|---|---|---|---|
| **plan-review** | M | Size-M plan before building | Every rule plausibly relevant to the plan, always `code-style` | no | no |
| **impl** | XS | A lap with a plan (`DECISIONS.md` § Plan) | `code-style` only (naming sweep) | yes | parent, inline (no subagent) |
| **impl** | S | A lap with a plan (`BRIEF.md` § Plan) | Rules the diff touches: path-scoped rules whose `paths:` match a changed file, always-on rules whose subject the diff changes; always `code-style` | yes | yes |
| **impl** | M | A lap with `DEVELOPMENT_PLAN.md` | Every rule plausibly relevant to the diff, always `code-style`; plus the critique lenses (`loop-check` step 2) | yes | yes |
| **gate** | any | A diff with no governing plan (owner-direct check, skill-loop D57); ends in fixes, tasks and questions, not a report (`loop-check` step 5, review-ends-in-fixes D1) | Rules the diff touches (as in the S row); always `code-style` | yes | no |

**Size** is the brief's size (`loop-refine` step 8, [`complexity-rubric.md`](../../loop-plan/references/complexity-rubric.md)). The depth follows it so a small round doesn't pay for the full fan-out. Two floors: a diff that touches auth, RLS, migrations or secrets runs at least the S row with `security` (and `database` for migrations); a diff that grew past its brief's size runs the row of the size it grew to. The tooling pass is the same at every size: it is deterministic shell whose cost is runtime, not tokens, and its failures are the cheapest findings to trust.

In the S row and above, err toward inclusion — a `not applicable` answer is cheap. The audit runs on every invocation at its row's depth; a re-check after a fix round re-runs only the affected rules and the tooling pass. State the mode and size in the summary's first line.

**Scope:** plan path (plan-review); the lap branch diff against its base (`git diff --name-only <base>...HEAD`) otherwise.

## Grading basis (contract vs drift vs advisory)

When the governing plan has a **Review contract** (plan review, impl), the contract is the bar the assignee was given:

| Basis | When | Max severity |
|-------|------|--------------|
| `contract` | Rule is pinned in the contract and the finding holds under the **pinned** text (`git show <pin>:<rule path>`) | Blocker |
| `drift` | Finding holds only under rule text changed after the pin (`git diff --name-only <pin>..HEAD -- .claude/rules`) | Warning |
| `advisory` | Rule is not pinned in the contract, but plausibly relevant | Warning |
| `repo-current` | No governing contract (gate mode, legacy plan without one) — current rule text is the bar | Blocker |

`drift` and `advisory` findings never block. The owner may promote one at Stop 2 (a Change verdict), which adds an **Amendments** row to the plan and turns it into `contract`. Legacy plan without a Review contract: use Conflict & compliance § Applicable rules as the pinned set, pinned at the plan file's last commit (`git log -1 --format=%h -- <plan path>`), and state that in the summary.

---


## Subagent contract

One focused, read-only reviewer per rule the mode's row selects (§ Modes); how many that is follows from the diff, never from a fixed number (check-ship-board D2). Each one gets:

- **Its one rule file** and nothing else from `.claude/rules/`.
- **The scope:** the diff (the plan, in `plan-review`). It does not read the wider repo; if a finding can't be judged from the rule and the diff, it says what it would need and the parent looks.
- **The contract lines that concern it:** the mode, the pin SHA, whether this rule is pinned, and what is already decided (Closed rows in `DECISIONS.md`, Amendments, confirmed standards diversions, a Pattern & precedent waiver). Already decided is not a finding; an undeclared deviation from the rule, or from the framework's documented practice the rule relies on, is.

It returns short findings only, a few lines each, no report:

```text
<Blocker | Warning | Suggestion> · <basis> · <file:line | plan section> · <what is wrong> · <rule § section> · <fix> [· owner question: <text>]
```

or `not applicable`. A question is attached only when resolving the finding hits the `agent-behavior` stop list. A reviewer that fails is listed as `not audited — rerun`, never dropped. Cross-rule overlap is the parent's to merge. Industry precedent stays with `loop-plan/references/review-precedent.md`.

### Category naming (code-style subagent, every mode)

The parent prompt for `.claude/rules/code-style.md` must require a naming sweep of the scope. The subagent reads `.claude/rules/code-style.md` § Naming and, when the scope extracts, renames or writes placement guidance, [`naming-extraction.md`](naming-extraction.md) (F3–F6), and reports a finding for each violation. Do not apply a stricter test than that rule section. Do not return `not applicable` just because quotes and imports look fine.

A reviewer sees only the diff, so the parent searches the repo for existing copies of each function, hook, component or type the diff adds, and passes the hits (paths and a few lines each) with the diff; without them a third copy can't be seen.

Do not flag test titles (`should … when …`), an example explicitly marked as the wrong name, or a path labeled as one shipped instance rather than the template.

Severity: **Warning** when guidance will be copied later; **Blocker** when the plan or diff leaves a third or later copy, or introduces an instance name as the shared home.

---


## Tooling pass

The parent runs these directly, alongside the reviewers (deterministic shell, no value in delegating). Summarize failures only.

**Contract gate list (SSOT — impl at every size and gate run the same list; plan phase gates cite it):**

- `pnpm validate:structure`
- `pnpm validate:feature-size`
- `pnpm validate:feature-docs:strict`
- `pnpm lint`
- `pnpm type-check`
- `pnpm arch:check`
- `pnpm test:run` — when the change touches tested logic or the plan requires tests; **not** a substitute for CI `test` job
- `pnpm test:staged` — preview only (dry-run); does not prove tests pass
- `pnpm format:check` — CI's required `test` job runs it, so drift fails the merge gate
- `pnpm validate:docs` and `pnpm validate:skills` — when the diff touches docs, rules or skills
- The lap's **acceptance test** (from `loop-plan`) — must pass; a failing acceptance test is always a Blocker

Each failing command becomes one finding, named by its command, with basis `contract` (`repo-current` in gate mode). Severity: Blocker for structural / type / lint / arch / format failures; tests follow whether the plan required them. Demote to Warning only with clear context.

**Classifier denylist (manual):** When the diff touches `scripts/change-classify.cjs` or adds `scripts/*staged*` / `scripts/*validator*`, flag any new enforcement paths missing from `TEST_INFRA_EXACT` / `TEST_INFRA_PREFIXES` in the summary (no new automation script).

## Plan-compliance subagent (impl only)

At S and M, one more read-only reviewer compares the diff against the **whole contract**: the plan (`BRIEF.md` § Plan or `DEVELOPMENT_PLAN.md`, including Review contract and Amendments), plan **Decisions made**, and sibling `DECISIONS.md`:

- Closed product/scope decisions and accepted Amendments vs actual code.
- Phases marked done vs actual code.
- Gates implied by the plan vs reality.
- Feature `README.md` content alignment the plan required (`pnpm validate:feature-docs:strict` covers presence; this covers content).

Same short findings. It also checks that every Closed lap decision that governs future work was folded into its home (feature README, vision, rule — skill-loop D48).

At XS the parent does the same comparison itself against the short plan in `DECISIONS.md` § Plan, in the same form. Excluded from `gate` (there is no plan to compare against).

## Severity

| Severity | Meaning |
|----------|---------|
| **Blocker** | Must fix before shipping (`loop-check` hands back to `loop-build`) |
| **Warning** | Should fix; risks tech debt |
| **Suggestion** | Nice to have |

The check summary is one line (`loop-check` § Output). It names the mode and size, what was fixed, the `drift` and `advisory` findings left for the owner, any rule not audited, and what was and was not verified.
