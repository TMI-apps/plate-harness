# Lesson procedure — what each step rests on

Read by [`meta-learn-lessons`](../SKILL.md) § Steps, which is the procedure. The section numbers below are cited from other files; keep them.

A lesson is guidance a blank capable model would **not** already apply, saved where the agent will see it before the same mistake repeats, in one home. Removing or narrowing the guidance that caused the mistake comes before adding anything. Restating textbook knowledge is worse than noise: the snippet is a lossy stand-in and the model then follows the snippet instead of what it knows.

## When it runs

- **Manual** (`/learn`, "retrospective", "sharpen rules"): **blocking, in this turn.** Do not wait for green CI, a code fix or the next verdict. If a commit or push is also in flight, persist the lesson before `git commit`. A long CI log or a red check in the same message is not a reason to skip it, and fixing the check does not complete `/learn`.
- **Proactive** (three or more failed attempts, a critical CI fix, a non-obvious repo discovery): only once the owner confirms the debugging is resolved, never as the main activity beside an active `spec-debug-runtime`. These two limits do not apply to a manual run.
- **Loop:** `loop-verdict` runs it on any non-Pass verdict with the plan's mistake signals; each lesson is one yes/no decision (`agent-behavior` rule § Protected Files) and is committed to the same PR only after a yes; a declined one becomes a backlog task (merge-is-pass D3).

**Mistake signal** (written into the plan's Notes during development by `loop-build` or `spec-debug-runtime` whenever the agent was corrected, reverted or repeated a failure): `request → wrong action → fix → lesson → add | narrow | delete | enforce`.

## 1. Inspect what happened

From the diff, `git log`, the conversation (corrections, wrong assumptions, failed tool calls) and failing checks: 3–7 bullets, symptom → root cause → fix, facts only. Read `documentation/DOC_RULES_INDEX.md` and the rules of the lesson's domain first, so an existing subsection is updated instead of a new one added.

## 1b. Reverse audit

Search `.claude/rules/` and `.agents/skills/` for lines related to the root cause and classify each hit:

- **Misleading:** it caused or encouraged the wrong behavior → delete or rewrite.
- **Overly broad:** right in spirit, wording invites misapplication → narrow.
- **Outdated:** the codebase or tooling has changed → delete.
- **Base knowledge:** restates what a capable model already chooses → delete.
- **Innocent:** leave alone.

Record `file : section → class → proposed action`; if nothing contributed, say so.

## 2. Form the lesson

Trigger (when should the agent remember it), constraint (what it must do or avoid), one domain. Merge near-duplicates and drop one-off noise.

## 2b. Blank-model test

Would a capable model with no project rules or skills already choose this correctly?

- **Yes → no prose.** List it under Omissions. If the struggle was "the model ignored general knowledge", there is no lesson to write.
- **No → persist**, when it is about this repo, product or owner: a convention, a local exception to common practice, a tooling default that differs from the usual, a tested owner preference.

The test gates prose only (tiers 3–5 below). A textbook mistake that an existing check can catch still takes tier 2.

## 3. Choose where it lives

One primary home; a one-line cross-link elsewhere if needed.

**Home ladder — cheapest first; the first tier that holds the lesson wins.** The cost is what later sessions pay: a check costs no context, an area home loads only for its area, a skill only when its stage runs, an always-on rule in every session. The ladder orders what is **added**; narrowing or deleting guidance that caused the mistake stays Step 1b.

1. **One way.** The mistake was possible because two ways to do the same thing exist → a `Foundation:` backlog task (`src/config/app-tasks.json`) to consolidate them. **Or the wrong foundation:** a feature kept failing in new ways because the mechanism it was built on is the wrong tool for its requirement → a `Foundation:` task to move it to the standard technique, plus one task per other place built on the same foundation; never a guard around the old base (foundations D2). This skill changes no product code.
2. **Check.** Tighten an existing check **only**: one config entry, pattern or test in a validator, lint rule, structure or architecture config, or test suite the repo already runs. Never loosen a check or touch a baseline (`.claude/rules/architecture.md` § Changing architecture rules and configs). **Proof first:** in a scratch copy outside the repo (a plain copy — not `git worktree`, never the working tree) the tightened check passes on the current tree and fails on the defect shape. A new validator script (plus its test) is its own lap → backlog task.
3. **Area-scoped home.** A fact or contract of one feature → that feature's `README.md`. A constraint on one kind of file across features → an existing path-scoped rule (`paths:`); a new one only together with its `AGENTS.md` catalog row, `documentation/DOC_RULES_INDEX.md` and the path-scoped list in `loop-plan` § Steps 6. Symptom → fix → `.agents/skills/spec-debug-runtime/references/patterns.md`. Each is read at a fixed step or loads by path; never start a new notes store.
4. **Skill or reference edit.** The lesson is about how a loop stage works → the skill that owns the stage, or its reference.
5. **Always-on rule.** Last. The ask states why tiers 2–4 can't hold the lesson.

**Fallback.** When tier 1, or a tier-2 check that is too big or unproven, ends in a backlog task, continue down the ladder so the lesson holds meanwhile. The persisted line names the task, and the task's description says to remove that line when it lands.

**Scope tag.** Tag every persisted lesson `repo` (true only for this app or repo) or `harness` (would help any fork of this harness). Where it is recorded: Step 4.

**Inside a tier, the usual home:**

| Lesson about | Home |
|---|---|
| A rule's catalog row | The `.claude/rules/<name>.md` file and its `AGENTS.md` row together |
| Generated mirrors | Never `.cursor/rules/*.mdc` or `.claude/skills/`; edit the source |
| Rule index, layer coupling | `documentation/DOC_RULES_INDEX.md`, `documentation/DOC_AGENT_WORKFLOW_LAYERS.md` |
| Migrations, schema, RLS | `database` rule |
| Auth, secrets, validation | `security` rule |
| Placement, imports, layers | `architecture` or `file-placement` rule |
| Tests | `testing` rule |
| Branches, PRs, production | `git-workflow` rule |
| Protected files, when to ask, reporting | `agent-behavior` rule |
| Env wiring, local setup | `documentation/DOC_WINDOWS_SHELL.md` (shell) or `README.md` |
| Edge Functions vs frontend | `cloud-functions` rule |
| Server state | `documentation/DOC_TANSTACK_QUERY.md` |
| A loop stage, commit or PR flow | The `loop-*` skill that owns it; `router/references/loop-map.md` |
| A repeatable symptom → fix | `spec-debug-runtime/references/patterns.md` |
| Product problem, persona, app role | `documentation/DOC_APP_VISION.md` |
| A reusable multi-step procedure | A skill, through [`meta-write-skill`](../../meta-write-skill/SKILL.md) |
| A harness-wide structural conflict | [`meta-audit-harness`](../../meta-audit-harness/SKILL.md), not ad-hoc multi-file edits |

## 4. Apply the edit

- Match the target file's tone and structure; a small bullet or subsection. A large rewrite needs the owner's explicit yes.
- **Checks (tier 2):** run the proof **before** the owner's yes/no, so the ask carries the entry, the command and both results. Check configs are protected files; apply only after the yes.
- **Removals and narrowing** from § 1b: show the line and the proposal first. Never delete or substantially rewrite rule content without the owner's approval.
- **Record the scope tag** (§ 3), one line per lesson:
  - **In a lap:** in the lap's section of `documentation/DOC_DECISION_LOG.md` (`## <lap-slug> — <branch>`, the section `loop-ship` writes; start the heading when the lesson comes first) — `Lessons: Lesson-scope: <repo|harness> — <file § section>`.
  - **Outside a lap:** the lesson gets a commit of its own, `docs(harness): lesson — <tl;dr>`, with the `Lesson-scope:` line in the body.
  - **Lesson became a backlog task** (tier 1, a check too big for this run, a declined lesson, a Drop): the scope goes into the task text.
- No secrets, long SQL or stack traces in rules or skills; summarize and name the migration or file.
- New files under `.agents/skills/` must fit the whitelist in `projectStructure.config.cjs`.

## 5. Report

The format is `SKILL.md` § Output: the lesson in one or two sentences, the exact file and section (for a check: the config file and the entry), the scope, the removals with the owner's decision, and the omissions, always including blank-model drops. Then stop; don't print the file.
