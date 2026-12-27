# Optimization levels — gates and outcomes

Read by [`spec-optimize-performance`](../SKILL.md) § Steps, which is the procedure. This file holds what the steps lean on: the four levels and their outcomes, the extraction gate, and what must be true before and after a change. Design and approach levels also feed [`loop-plan/references/deepen-modules.md`](../../loop-plan/references/deepen-modules.md) during planning.

Fixing at the wrong level wastes work: a complex function may need a design change, not a refactor. Look at all four levels before changing anything, highest first.

## The four levels

| Level | Question | Outcomes |
|---|---|---|
| 1 Design | Does this code or feature need to exist, in this layer, with this scope? | 1A delete · 1B replace with a library or built-in · 1C simplify scope (drop unused edge cases, split responsibilities, move to the right layer) · 1D keep |
| 2 Approach | Are the algorithm, data structure, control flow and abstractions right? | 2A different algorithm · 2B different data structure · 2C remove abstractions · 2D keep |
| 3 Efficiency | Renders, data fetching, memory and cleanup, bundle | 3A memoize or cache · 3B fix the fetching pattern · 3C fix cleanup · 3D bundle (split, defer) · 3E keep |
| 4 Complexity | Structure against the thresholds in `code-style` rule § Complexity (SSOT `eslint.config.js`; run `pnpm lint`) | 4A extract · 4B simplify conditionals · 4C reduce coupling · 4D parameter object · 4E accept |

- A level 1 fix makes the lower levels irrelevant; a level 2 rewrite replaces level 4. Independent options combine (3A + 4B).
- Order several hotspots by level first, then by churn (`git log --since="30 days ago" --name-only --pretty=format: | sort | uniq -c | sort -rn | head -20`) and by how many files import the code. Rough cut-offs: more than 10 commits a month is high churn, more than 5 importing files means a wide blast radius, and a file that imports 10 or more things is doing too much.
- Before calling code dead, search for every usage, and check whether it sits behind a flag that is never on.
- Moving code to the correct layer (1C) comes before the extraction gate below: wrong-layer code moves even when it has one use.

## Rule of Three

Applies to every extraction (4A, and helpers a rewrite produces).

**A novel abstraction inferred from duplicated business logic is not extracted until `.claude/rules/code-style.md` § Naming says so.** Copy-count thresholds and the extract checklist live only in that rule section. This section blocks a speculative extract the rule does not require: every extraction adds indirection, and a feature should stay traceable without opening more than five files.

**Not governed by it:**

1. **Names and copy counts:** `code-style` § Naming.
2. **Established primitives and patterns:** reuse standard UI controls, kit components, platform APIs and existing repo abstractions at once. A text input does not need three contextual copies before it uses a role-named control.
3. **Thin project primitive with an existing contract:** a first-use wrapper is justified when it enforces an established project-wide contract (theme, accessibility, validation, error presentation). Otherwise use the underlying primitive; no speculative passthrough wrapper.
4. **Composition and boundaries:** context-specific labels, data and behavior stay in props, the caller or a thin contextual wrapper from day one. That is placement, not an abstraction inferred from duplication.

**Exceptions for a novel extraction (rare; write down why):**

1. **Wrong layer:** business logic in a component moves to the correct layer even with one use.
2. **Testability:** the function cannot be tested as it is, and extraction makes an isolated test possible.
3. **Extreme complexity:** cognitive > 25 and cyclomatic > 15 and > 150 lines.
4. **Rewrite side effect:** helpers that fall out of a level 2 rewrite (note it in the commit message).

In doubt, accept the complexity (4E).

## Proportionality gate (before any 4A)

Optimize for maintainability, not for the metric. Choose **4E** and record one tag when the extraction would not pass all of these:

| Check | 4E tag when it fails |
|---|---|
| `code-style` § Naming requires the extract, or an exception above applies | `[single-use]` |
| The function does several unrelated things | `[cohesive]` |
| Cognitive complexity is high, not only the statement count (style copying, config objects and DOM work inflate statements) | `[verbose-ops]` |
| A new developer would read it more easily afterwards, and it would not create files with one or two private helpers | `[readable]` |

Signs the code already has too much indirection, where the fix is 2C and not more extraction: util or helper files that keep growing, passthrough or wrapper functions that add nothing, interfaces or base classes with one implementer, "for future flexibility" comments, and no quick answer to "where does X happen?".

## Before and after a change

| Action | Before | After |
|---|---|---|
| Delete (1A) | Every reference searched | Tests still pass |
| Replace (1B), rewrite (2A–2C), refactor (4A–4D) | Tests that pin the current behavior, colocated (`testing` rule § What to test and how) | The same tests pass; for a refactor, the metrics meet the thresholds |
| Optimize (3A–3D) | Behavior tests plus a baseline: render count, query count and time, or bundle size | The same measurement, improved |

After any of them: `pnpm lint`, `pnpm type-check`, and for moved or extracted code `pnpm validate:structure` and `pnpm arch:check`. Extracted code follows `architecture` rule § Code placement and `architecture` rule § Folder structure; a new folder needs the whitelist in `projectStructure.config.cjs` (protected — ask first). Committing is `loop-ship`'s job, never done from here.
