# Refresh — re-check saved lessons against the code

The second job of [`meta-learn-lessons`](../SKILL.md): instead of saving a new lesson, audit the ones already saved. A lesson whose file, symbol or behavior has changed keeps steering later laps wrongly, and nobody re-reads it on their own. Adopted from Compound Engineering `ce-compound` refresh (v3.38.2) (lesson-refresh-sizing D2–D4).

Run it when the owner asks ("refresh the lessons", "are the lessons still right"), or when [`meta-audit-harness`](../../meta-audit-harness/SKILL.md) calls it.

## Scope

List every saved lesson, one row each:

- **Indexed lessons:** `Lessons: Lesson-scope: <repo|harness> — <file § section>` lines in `documentation/DOC_DECISION_LOG.md`, and commits titled `docs(harness): lesson —` (their body carries a `Lesson-scope:` line) ([`lesson-procedure.md`](lesson-procedure.md) § 4).
- **Area homes** (ladder tier 3, § 3): `## Decisions` sections and contract bullets (rules a change must keep) in `src/features/*/README.md`, rules with `paths:` in `.claude/rules/`, and the entries in `.agents/skills/spec-debug-runtime/references/patterns.md`.

Not in scope: checks (tier 2 proves itself every time it runs); skills and always-on rules, which `meta-audit-harness`'s coherence lens checks against the rest of the harness (refresh checks lessons against the code); `Foundation:` backlog tasks, which are lessons not yet applied. A hint from the owner ("only the tasks feature") narrows the list; it never widens it.

## Investigate

For each lesson, read what it cites and the code it is about **on the default branch**, not a working tree with unmerged work. One read-only subagent per area keeps the reads parallel when the list is long. Answer per lesson:

- **Still there?** The files, symbols, config keys and commands it names exist and still mean what the lesson says. A moved line number is not drift; cite the symbol instead.
- **Still true?** The behavior it describes is what the code does now.
- **Still needed?** The code or a check now enforces it on its own, so the prose adds nothing.
- **Against other lessons or guidance?** Two lessons contradict each other, or a lesson contradicts a rule or skill it names. A contradiction misleads now, so it outranks plain staleness.
- **In the cheapest home?** A check the repo already runs could now hold it ([`lesson-procedure.md`](lesson-procedure.md) § 3, tier 2).

A lesson you cannot verify is not false: keep it and say what could not be checked.

## Classify

Exactly one outcome per lesson. Lessons in `.claude/rules/**` or `.agents/skills/**` (path-scoped rules, debug patterns) are protected files: every change to them, an Update included, waits for the owner's yes (`agent-behavior` rule § Protected Files).

| Outcome | When | Applied |
|---|---|---|
| **Keep** | still there, true and needed | — |
| **Update** | true, but a citation moved or was renamed | the meaning must not change; in a feature README or a `DOC_DECISION_LOG.md` index line, applied without asking; in a protected file, after the owner's yes |
| **Move down** | a cheaper tier (usually a check) can hold it now | prove the check fails on the defect before the table ([`lesson-procedure.md`](lesson-procedure.md) § 4); after the owner's yes, add the check, then remove the prose |
| **Consolidate** | two lessons say the same thing | after the owner's yes: one home keeps it, the other line goes |
| **Delete** | the code it described is gone, or code now enforces it | after the owner's yes |
| **Report** | it contradicts a rule or skill, or the code drifted from guidance that still holds | never here: see below |

A contradiction with a rule or skill is **reported**, never fixed here: it goes to `meta-audit-harness` or becomes a backlog task. When a lesson and the current code disagree but the lesson still holds as guidance, report it as a possible product regression instead of rewriting the lesson to match the code. A refresh never changes product code.

## Ask and apply

Apply the Updates that need no yes first. Then show every other row, protected Updates included, as one table (`# | lesson | where | outcome | evidence`) and ask once which row numbers to apply ([`asking.md`](../../loop-refine/references/asking.md): a decision card with the table in its context, or the chat message and the question tool without artifacts), the same gate `meta-audit-harness` uses. Under [`loop-orchestrate`](../../loop-orchestrate/SKILL.md), send the table to the orchestrator instead. Apply only the approved rows, one at a time; a declined row stays as it is.

## Report

One line per lesson with its outcome and evidence, then the counts: `Refresh: <n> kept · <n> updated · <n> moved down · <n> consolidated · <n> deleted · <n> reported`. Commit the applied rows on a branch, never on `main` (`git-workflow` rule § Mode-aware branch gate; in a lap, on the lap's branch), as `docs(harness): refresh lessons — <counts>`.
