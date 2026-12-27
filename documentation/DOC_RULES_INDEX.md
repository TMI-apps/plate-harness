# Rules Index

Which rules to re-check when one changes, and how to add a rule. What each rule is for: the `AGENTS.md` catalog (§ Rules), which is the description SSOT; what it says: the rule file itself. This file does not restate either.

## Consistency Check Matrix

When modifying a rule, check these related rules and skills (SSOT — rules carry no Related Rules footer):

| Rule | Check These Rules |
|------|-------------------|
| `code-style` | architecture, testing, spec-optimize-performance + spec-check-layer skills |
| `app-code` | architecture, code-style, debugging, file-placement, `featureBudgets.config.cjs`, `documentation/DOC_TANSTACK_QUERY.md`, spec-optimize-performance skill |
| `architecture` | app-code, code-style, testing, security, cloud-functions, database, spec-optimize-performance skill (refactors respect placements) |
| `testing` | code-style, architecture, debugging, cloud-functions (Edge Function testing) |
| `security` | architecture, code-style, cloud-functions, database, api-integration (MCP-first principle), `documentation/DOC_WINDOWS_SHELL.md` (env vars) |
| `git-workflow` | agent-behavior, cloud-functions, testing, `loop-ship/references/modes-ab.md` |
| `agent-behavior` | git-workflow, debugging, architecture (layer-consistency stop), loop-build + loop-ship + loop-verdict skills |
| `cloud-functions` | architecture, security, testing (Edge Function testing pointer), git-workflow (production row), `documentation/DOC_CLOUDFLARE_WORKERS.md` § Staging backend |
| `database` | security (§ Database verification), app-code, `documentation/DOC_CLOUDFLARE_WORKERS.md` § Staging backend |
| `api-integration` | security, database, cloud-functions |
| `debugging` | testing, architecture, agent-behavior, spec-debug-runtime skill |
| `file-placement` | architecture, `projectStructure.config.cjs`, `scripts/project-structure-validator.js`, `documentation/PROJECT-STRUCTURE-VALIDATION.md` |

`documentation/DOC_WINDOWS_SHELL.md` (shell rules and env vars) is on-demand, not a rule: when a rule changes env var or secrets guidance, check it too.

## Adding a New Rule

1. Create `.claude/rules/<name>.md`. No frontmatter = always on; add `paths:` (list of globs) to load it only for matching files. Prefer a skill in `.agents/skills/<name>/` when the guidance is a procedure, not a constraint.
2. Add its row to § Consistency Check Matrix (rules carry no "Related Rules" footer).
3. Add a row to the `AGENTS.md` catalog (that row is the description SSOT).
4. Update the related rules' matrix rows to reference the new rule.
5. Commit: the pre-commit hook generates `.cursor/rules/<name>.mdc` (or run `node scripts/sync-agent-config.mjs`).
