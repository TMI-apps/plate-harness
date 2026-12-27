# Remove a feature or module

Read in [`loop-plan`](../SKILL.md) when the work deletes a named feature, component, module, path or engine — including "is the old path gone?" after a flag-off or replacement. The plan carries the removal table; `loop-build` executes it and the result goes into the check summary. A one-file delete with no references is a normal plan step.

The usual failure is deleting the files that obviously *are* the target and leaving everything that *points at* it: an import, a route registration, a flag key, a CI job, a README line. So the search for references is mandatory, and it has two layers.

## Principles

1. **Targeted.** One named target and everything that only existed to support it. Not a repo-wide dead-code sweep.
2. **Verify before deferring.** A reference that looks dead but can't be proven dead is investigated (see Classify), not handed to the owner. Only what is still unresolved after that is listed, with what was checked.
3. **Plan before touching.** The removal table sits in the lap's plan; execution is incremental and gated by the repo's tests.
4. **Greenfield-clean end state.** The tree should look as if the remaining design had been the only one. Turning off a flag or deleting one caller is not done. Residue is part of the target: modules still carrying the deleted name, unused fallbacks, archive fixtures, seed-from-old-engine helpers, stale **live** docs (feature `README.md`, `ARCHITECTURE.md`). History is not residue: `CHANGELOG.md` and `documentation/jobs/**` stay.
   - This widens the plan, never the execution: residue items are plan lines inside the brief's edges (skill-loop D51). When the owner asks for "as clean as if we designed it this way from the start", unresolved items lean toward delete or rename.
   - A filename that only exists because of the old name is renamed during the build, with references updated both ways (`file-placement` rule § File moves and renames). No slim husk of `oldName.ts`.

## Map every reference

- **Target:** a component name, directory, route prefix, module or flag key. A name that matches two unrelated things the brief can't tell apart is a true tie — ask.
- **Structural layer:** imports and exports, usages, route registrations, tests that import the target, type references. Use the repo's own tooling where it exists; grep works as a fallback.
- **Textual layer** (what static analysis can't see: string-keyed dispatch, flag keys, env var names, CI job names, config entries, i18n strings, docs): run [`../scripts/reference_scan.py`](../scripts/reference_scan.py) on the repo root with the target's name and its case variants (PascalCase, camelCase, snake_case, kebab-case, SCREAMING_SNAKE_CASE, plain words). It skips vendor and build directories and buckets hits by kind.
- Asset types to cover, and what is out of scope (database tables, migrations, warehouse assets: flag them, don't touch them): [`removal-assets.md`](removal-assets.md).

## Classify every hit

- **Remove:** exists only to support the target.
- **Keep:** shared code that handles the target as one of several things.
- **Uncertain:** unreferenced structurally, but possibly reached dynamically. Investigate first: the name as a plain string in config, registry and dispatch files; decorator or annotation registration; a public export something outside the repo could call; git history for why it exists.

Three traps:

- **Flag-off is not a purge.** A removed rollback switch with the old engine, its constants, fixtures and test helpers still in the tree is the state a purge is most often asked to finish. On "did you fully delete X?", treat the leftover as the target and run the mapping again; an earlier phase flipping the flag proves nothing about the engine.
- **An emptied container.** When the target was the only job in a workflow file, the only route in a router or the only entry in a config block, removing it can leave a file that is empty or invalid. Make it its own plan line (delete the file, or leave a scaffold) instead of silently picking.
- **Cascading dead code in an edited file.** A prop, parameter, helper or import that only fed the removed branch is now dead, and it was never in the reference map. After editing a file, check its diff once more for what became unreachable.

## Plan, execute, report

- **Plan:** the removal grouped by asset type, each line remove / keep / uncertain with a one-line reason. No owner review of the plan (skill-loop D2). Items still uncertain go to the owner only when they are on the stop list (`agent-behavior` rule § When to ask); otherwise they are kept and listed as follow-ups. Removing data (tables, migrations, stored rows) is always a stop-list item.
- **Execute (`loop-build`):** note the starting commit as the checkpoint. Remove in small batches by asset type, and run the tests after each (`testing` rule § Local test authority: targeted per batch, `pnpm test:run` at the end). A red batch stops the removal until it is resolved.
- **Residue sweep** after the last green batch: rerun `reference_scan.py` with the same variants. Every surviving hit is keep-justified in the report, not just observed. Live source and feature `README.md` hits are residue; a leftover old-name file is renamed and the sweep rerun.
- **Report (check summary):** what was removed by category with counts, the residue sweep result with a reason per surviving hit, what was kept and why, follow-ups (for example an orphaned migration, out of scope), and the checkpoint to roll back to.
