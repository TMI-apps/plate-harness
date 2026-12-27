
# Testing Standards

## Test Authority — a failing test is a claim, not ground truth

A failing test proves only that code and test disagree. Decide which one is wrong **before** touching production code.

- **Ground-truth hierarchy** (higher wins): user-verified behavior > shipped sibling implementation > official docs > freshly written test.
- **Explicit verdict first:** state "code is wrong because X" or "test is wrong because Y" — with a cited ground-truth source — before any fix.
- **Never** trust a test written in the same session over user-verified behavior.
- **Red-flag loop detector:** swapping implementation approach twice for the same failing test → suspect the test.
- **Expected values** in tests must derive from the shipped SSOT implementation or data, never from an independent re-derivation.

Cross-link: `.agents/skills/spec-debug-runtime/references/patterns.md` § "Failing test loop".

## Local test authority (commit vs merge)

| Layer | Command | Authority |
|-------|---------|-----------|
| Preview | `pnpm test:staged` | Dry-run only — shows mode + paths; does not run tests |
| Live (no commit) | `pnpm test:staged:live` | Same runner as pre-commit hook |
| Commit | pre-commit related/full/node-scripts-only | Fast feedback; **not** merge-safe |
| Merge | CI `test` job (`test:classify` + `test:run` + `type-check`) | **Authoritative** |
| Local CI parity | `pnpm test:classify && pnpm test:run` | Before validate / large PRs |
| Force full locally | `PRECOMMIT_TEST_FULL=1` | Escape hatch |

SSOT: `documentation/DOC_AGENT_WORKFLOW_LAYERS.md` § Local git; classifier `scripts/change-classify.cjs`; executor `scripts/test-staged.cjs`.

## Testing documentation SSOT

- **Human + fork onboarding:** `documentation/DOC_TESTING.md` — runners, placement, naming, examples, checklist.
- **This rule:** test authority philosophy, commit vs merge tiers, coverage expectations, Edge Functions policy.

## Runner selection

- **`src/**` and `tests/**` (Vitest):** `*.test.ts` / `*.test.tsx` — `pnpm test:run`.
- **`scripts/*.test.cjs` (Node `node:test`):** `pnpm test:classify` only; excluded from Vitest.
- Full tree and examples: `documentation/DOC_TESTING.md` § Runner decision tree.

## When to use TDD

This repo is **not** test-first by default. Default: add meaningful automated tests **alongside** implementation when the plan or § What to test and how applies.

**Use TDD (red → green → refactor)** when:

- Pure functions, parsers, classifiers, or algorithms with clear inputs/outputs
- Tooling under `scripts/` with deterministic behavior
- Regression-prone logic where expected output is known from specs, fixtures, or shipped sibling code

**Do not default to TDD** when:

- UI flows, MUI components, or layout (manual/browser validation is default — `.claude/rules/workflow.md`)
- Supabase RLS, auth, or Edge Functions (see § Edge Functions Testing — manual)
- The spec is still ambiguous — resolve with user verification first (`.agents/skills/loop-refine/SKILL.md`)

Even in TDD, § Test Authority applies: expected values must trace to a cited ground-truth source, not an ad-hoc re-derivation.

Cross-link: `.claude/rules/workflow.md` § During development.

## What to test and how

- Test behavior through public APIs (business logic, user flows, error paths, edge cases), not implementation details, third-party code, or trivial getters.
- **Colocate** unit tests: `Module.ts` → `Module.test.ts(x)` in the same folder. `tests/` holds shared setup only (`setup.ts`, `test-utils.tsx`, future `integration/`, `e2e/`) — not a mirror of `src/`.
- **Mandatory name pattern:** `"should [expected behavior] when [condition]"` for Vitest `it()` and `scripts/*.test.cjs` `test()` names.
- Shared helpers from `tests/test-utils`: `renderWithProviders`, `renderHookWithProviders`, `createDefaultAuthContextValue` (`documentation/DOC_TESTING.md` § Shared utilities).

## Edge Functions testing

Edge Functions have **no staging** in any mode: one `supabase functions deploy <name>` affects production and every preview at once, with no automated tests or rollback. So prefer frontend logic where possible (it gets a preview per § Mode behavior table → **staging** in `.claude/rules/git-workflow.md`), test functions manually before deploying, and document each function's test procedure. Architecture: `.claude/rules/cloud-functions.md`.

### Release validation gate

Before production (§ Mode behavior table → **production**: A/B promote; C merging the PR), verify required CI checks are green, manual happy-path and key error-path tests are done, and any in-scope Edge Function behavior was re-tested against the currently deployed function version.

## Related Rules

When modifying this rule, check `code-style`, `architecture`, `workflow`, `debugging`, and `cloud-functions` (Edge Function testing).
