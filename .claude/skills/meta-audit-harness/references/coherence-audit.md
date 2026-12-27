# Coherence lens — scope, owners, tiers

Read by [`meta-audit-harness`](../SKILL.md) § Steps, which is the procedure. This file holds what the coherence lens audits, who owns which concept, and how findings are tiered.

## Scope

| Set | Paths | Treatment |
|-----|-------|-----------|
| **Harness corpus** | `AGENTS.md`, `CLAUDE.md`, `.claude/rules/*`, `documentation/DOC_RULES_INDEX.md`, `.agents/skills/**`, `ARCHITECTURE.md`, `documentation/DOC_AGENT_WORKFLOW_LAYERS.md` | Audited; edited after the gate |
| **Routing spine** | `router/SKILL.md`, `router/references/loop-map.md`, `router/references/catalog.md`, `DOC_AGENT_WORKFLOW_LAYERS.md` | Audited; updated when routing changes |
| **Artifacts** | `documentation/jobs/harness/` (issue tables, ledgers, `entry-points.yaml`) | Audit outputs persist here |
| **Reference only** | User and plugin skills outside the repo; generated mirrors (`.cursor/rules/*.mdc`, `.claude/skills/`) | Read for overlap; never edited |

## Who owns what

A concept stated in two places drifts. The fix moves it to its owner and leaves a pointer.

| Concept | Owner |
|---|---|
| Rule text | `.claude/rules/<name>.md` |
| A rule's short "what for" and its always-on / path-scoped section | `AGENTS.md` catalog row (rule files carry no `description` frontmatter); it must agree with the rule's `paths:` |
| Rule index and cross-rule relationships | `documentation/DOC_RULES_INDEX.md` (links only, no rule prose) |
| Skills vs rules vs scripts, and the "when you change something" rows | `documentation/DOC_AGENT_WORKFLOW_LAYERS.md` |
| Enforced structure | `architecture` rule; `ARCHITECTURE.md` gives the overview and links, it does not restate the rule |
| Which stage runs when | `router/SKILL.md` and `router/references/loop-map.md`; tie-breaks in `router/references/tiebreaks.md` |
| Skill registry | `router/references/catalog.md` |
| A skill's procedure | That skill's `SKILL.md`; one primary outcome per skill |
| A skill's subagent prompts | That skill's `references/subagent-briefs.md`, one per orchestrating skill; the audit's own are [`subagent-briefs.md`](subagent-briefs.md). A brief that edits files is a finding (lenses are read-only) |

Usual findings: a catalog row whose path or section disagrees with the rule file; an `@` import of a `.claude/rules/` file in `AGENTS.md` or `CLAUDE.md` (Claude Code already loads it, so it loads twice); a rule index or layers-doc row pointing at a deleted path; a skill added, renamed or removed without its catalog row, router entry and layers-doc row; two skills that fire on the same request with no tie-break; a rubric or checklist copied into a second file. Orphans and outside content: [`foreign-content.md`](foreign-content.md).

## Modes and tiers

- **Full:** the scan plus every lens in [`subagent-briefs.md`](subagent-briefs.md). **`--quick`:** the scan plus the conflict, handoff and catalog lenses.
- **Blocking:** a broken spine (missing router or catalog entry, dead handoff), a contradiction on a sensitive action (commit, push, protected files), a pointer to something that no longer exists.
- **Advisory:** wording, cosmetic duplication. The always-on budget is not advisory: it is a ratchet enforced in `pnpm test:classify` (`documentation/jobs/harness/entry-points.yaml`), lowered after a trim.
- A finding raised by two or more lenses goes first.

## Gate and apply

No edit before the owner picks rows. Apply one row at a time; supersede, don't silently delete. Protected paths need the owner's yes per `agent-behavior` rule § Protected Files; an earlier job's consent never carries over. More than about five blocking rows, a structural move of an owner, or a restructure of the always-on rules becomes a backlog task for the loop, not an ad-hoc apply.
