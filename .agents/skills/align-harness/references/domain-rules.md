# Domain — `.claude/rules/**`

Audited by **Lens 2 (SSOT)**, **Lens 6 (catalog drift)**, **Lens 8 (loadability)**.

## Scope

- `.claude/rules/*.md` bodies and `paths:` frontmatter (generated `.cursor/rules/*.mdc` are out of scope)
- Cross-rule references and `documentation/DOC_RULES_INDEX.md` deep links
- Always-on context budget (advisory)

## SSOT rules

| Concept | Owner |
|---------|-------|
| Rule prose | `.claude/rules/<category>.md` |
| Short description | YAML `description` in same file |
| Topic index | `documentation/DOC_RULES_INDEX.md` |

## Common findings

- Stale `RULE.md` paths after migration
- Duplicate guidance across rules (supersede, don't parallel-copy)
- `alwaysApply: true` payload over advisory byte budget

## Resolution patterns

- Supersession note in body when absorbing another rule's section
- Mechanical drift → `harness_scan` facts + catalog lens
- Large budget fixes → follow-up plan (not blocking in cap apply)
