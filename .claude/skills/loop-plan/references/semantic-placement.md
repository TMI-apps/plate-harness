# Semantic placement repair

Read from [`deepen-modules.md`](deepen-modules.md) when code sits in the wrong layer or feature. The tools check paths and imports; this covers what they cannot judge. Run the tooling pass first ([`loop-check/references/rule-audit.md`](../../loop-check/references/rule-audit.md), or `pnpm validate:structure`, `pnpm lint`, `pnpm arch:check` green) and do not re-report what it covers: file location, layer boundaries, relative imports, cycles, orphaned modules, file naming.

## What the tools miss

| Kind | Looks like |
|---|---|
| Misplaced concern | Business logic, API calls or data transforms in a component; React or DOM code in a util; business rules in a hook that should only orchestrate |
| Missing abstraction | The same logic or data access repeated across files or features (use the lenses in `deepen-modules.md` § 2) |
| Feature boundary | A feature importing another feature's internals; shared code living inside one feature |
| Intent | A file in a valid but wrong home: a utility under `components/helpers/`, a feature-specific hook in `shared/hooks/` |

## Planning a move

- For each finding: current path, intended path (it must be allowed by `projectStructure.config.cjs`), the reason, how many files import it, and whether the move is a plain move, a move with import updates, or a move that also splits or extracts logic.
- Check that the move creates no cycle. Group files that should move together, and move dependencies before dependents.
- Order: quick wins (few dependents, clear benefit) and foundation fixes that unblock others first.
- The agent performs the move (`file-placement` rule § File moves and renames): `@/` aliases only, barrels and `import type` updated, then `pnpm validate:structure`, `pnpm arch:check` and `pnpm type-check`.
- Never change the whitelist, a rule or a baseline to absorb a violation (`architecture` rule § Changing architecture rules and configs); violations already in `.dependency-cruiser-baseline.json` are not this lap's findings.
- Update `ARCHITECTURE.md` after a structural change. Commits happen in `loop-ship`.
