# Testing Standards

## Test Authority — a failing test is a claim, not ground truth

A failing test proves only that code and test disagree. Decide which one is wrong **before** touching production code.

- **Ground-truth hierarchy** (higher wins): user-verified behavior > shipped sibling implementation > official docs > freshly written test.
- **Explicit verdict first:** state "code is wrong because X" or "test is wrong because Y" — with a cited ground-truth source — before any fix.
- **Never** trust a test written in the same session over user-verified behavior.
- **Red-flag loop detector:** swapping implementation approach twice for the same failing test → suspect the test.
- **Expected values** in tests must derive from the shipped SSOT implementation or data, never from an independent re-derivation.

## Local test authority (commit vs merge)

Pre-commit and `pnpm test:staged(:live)` are fast feedback, **not** merge-safe; the CI `test` job (`test:classify` + `type-check` + the classifier's Vitest run on the branch's changed files) is the merge gate; when the full `test:run` runs instead is `documentation/DOC_AGENT_WORKFLOW_LAYERS.md` § CI test scope. Full local run: `pnpm test:classify && pnpm test:run` (more than CI runs on a PR); force full locally: `PRECOMMIT_TEST_FULL=1`. Tier table: `documentation/DOC_AGENT_WORKFLOW_LAYERS.md` § Local git (classifier `scripts/change-classify.cjs`, executor `scripts/test-staged.cjs`).

## Runner selection

- **`src/**` and `tests/**` (Vitest):** `*.test.ts` / `*.test.tsx` — `pnpm test:run`.
- **`scripts/*.test.cjs` (Node `node:test`):** `pnpm test:classify` only; excluded from Vitest.
- Full tree, examples and the human guide: `documentation/DOC_TESTING.md`.

## When to use TDD

This repo is **not** test-first by default: add meaningful automated tests **alongside** implementation when the plan or § What to test and how applies.

- **Use TDD (red → green → refactor)** for pure functions, parsers, classifiers and algorithms, deterministic tooling under `scripts/`, and regression-prone logic whose expected output is known from specs, fixtures or shipped sibling code.
- **Not by default** for UI flows, kit components and layout (browser validation, the phase gates in `loop-build`), for Supabase RLS, auth and Edge Functions (manual, § Edge Functions testing), or while the spec is still ambiguous (`.agents/skills/loop-refine/SKILL.md`).

Cross-link: `.agents/skills/loop-plan/SKILL.md` § Steps 5 (acceptance test first).

## What to test and how

- **Colocate** unit tests: `Module.ts` → `Module.test.ts(x)` in the same folder. `tests/` holds shared setup only (`setup.ts`, `test-utils.tsx`, future `integration/`, `e2e/`) — not a mirror of `src/`.
- **Mandatory name pattern:** `"should [expected behavior] when [condition]"` for Vitest `it()` and `scripts/*.test.cjs` `test()` names.
- Shared helpers from `tests/test-utils`: `renderWithProviders`, `renderHookWithProviders`, `createDefaultAuthContextValue` (`documentation/DOC_TESTING.md` § Shared utilities).

## Edge Functions testing

Edge Functions have no staging and no automated tests: prefer frontend logic, test functions manually before deploying, and re-test in-scope function behavior before production. Policy and release gate: `.claude/rules/cloud-functions.md` § Testing and release.
