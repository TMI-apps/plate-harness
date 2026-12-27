# Naming at extraction or rename time (F3–F6)

The part of `.claude/rules/code-style.md` § Naming that applies only when shared logic is extracted, something is renamed, or placement guidance is written. F1 (name by role) and F2 (notice at 2, extract at 3) stay in the rule and load in every session; the rule points here. Read by `loop-build` before an extract or rename and by [`rule-audit.md`](rule-audit.md) § Category naming when it reviews one.

- **F3 — Extraction includes a naming pass.** When logic moves to a shared module, re-evaluate its name at the new reuse level and rename it if it still encodes the first consumer. Leave no alias named after the original feature unless it is marked deprecated with a removal note. "Minimize the diff", "don't rename files", and "avoid unrelated churn" don't skip this pass.
- **F4 — Guidance is in the blast radius.** A rename or extraction isn't done until every reference in `AGENTS.md`, the router, skills, rules, placement tables, examples, and match or route patterns is updated in the same change. Those reference updates need no separate approval (`.claude/rules/agent-behavior.md` § Protected Files); any other edit to those files still stops for approval.
- **F5 — Guidance cites roles and locations.** Placement tables and routing say where a role lives ("radial menu primitives live in `<dir>/`"), not "add menus to `useTradeOrbit.ts`". A concrete file is cited only as a labeled example, never as the canonical home.
- **F6 — Match on categories.** Globs, path patterns, and router triggers match directories or category terms, never an instance name alone.

**When an extract or rename is required:** (1) extract the shared logic; (2) rename it to the role, with a deprecated alias only if needed and a removal note; (3) search all guidance and routing patterns for the old name and update them; (4) remove the second-copy markers the extraction resolved.
