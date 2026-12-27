---
name: meta-grade-rule
description: >-
  Critiques or rewrites one rule, command or skill file without executing it. The critique says
  what the file supplies that a model can't know or must not decide alone (repo facts, owner
  decisions, hard constraints) and what it can lose (text a capable model does unprompted, text a tool enforces,
  repeats, scripted wording); improve mode rewrites it for brevity, one home per fact,
  separation of concerns, imperative voice and positive framing. Use when the owner wants a rule
  scored, critiqued, graded or tightened, runs /rule-quality or /grade-rule, or the harness
  audit flags one file's wording. Not for the whole harness (use meta-audit-harness) or
  authoring a skill (use meta-write-skill).
---

# meta-grade-rule

When this skill is done, the owner has a short critique with evidence from the file, or a rewritten file that keeps every behavior of the original in fewer, clearer words. There is no numeric score (meta-skills-slim D2).

## Edges

| Field | Value |
|---|---|
| In | One attached file (`.claude/rules/**/*.md`, a `SKILL.md`, or command text) — treated as the subject, never executed |
| Out | A critique, or the rewritten file |
| Calls | always → [`references/rubric-and-standards.md`](references/rubric-and-standards.md) |
| Called by | [`meta-audit-harness`](../meta-audit-harness/SKILL.md) (one file's wording), [`meta-learn-lessons`](../meta-learn-lessons/SKILL.md) (tightening a rule) · owner |
| Next | Back to the caller |
| Owner stops | Writing a rewrite of a protected file (`agent-behavior` rule § Protected Files) |

## Steps

1. **Pick the mode** by intent: critique, improve, or both (critique first, then fix what it found). A request to "grade" or "score" gets the critique.
2. **Critique:** read the file as the subject. For each passage decide, with a quoted line as evidence ([`references/rubric-and-standards.md`](references/rubric-and-standards.md) § Critique). End with the one to three changes that matter most.
3. **Improve:** rewrite to the quality standards (same file § Quality standards); keep every behavior, and list anything dropped and why.
4. **One home for the description:** a rule file carries no `description` frontmatter; its "what for" line lives only in the `AGENTS.md` catalog row (`AGENTS.md` § Rules), so change it there.

## Examples

**Example 1 — critique**
Input: "Grade `.claude/rules/security.md`."
Output: keeps (env var names, where secrets live) · can go ("mention when a restart is needed": a model does this unprompted) · top fix: cut that list to one line.

**Example 2 — improve**
Input: "Tighten the testing rule."
Output: rewritten rule 30 % shorter; a list of merged duplicates; no behavior dropped.

## Output

```text
Critique: <file> · keeps <what only it supplies> · can go <passages, with the reason> · top fixes <1–3> | Improve: <file> · Δ lines · dropped <none | items>
```

## Not for

| Case | Use |
|---|---|
| Conflicts or cost across the harness | [`meta-audit-harness`](../meta-audit-harness/SKILL.md) |
| Writing or restructuring a skill | [`meta-write-skill`](../meta-write-skill/SKILL.md) |
