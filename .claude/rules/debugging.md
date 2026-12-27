# Debugging and Logging

## Logs

- Do not remove debugging logs until the user confirms they are no longer needed.
- Gate logs behind a flag so production can switch them off (for example `if (import.meta.env.VITE_DEBUG_API) { console.log(...) }`).

## Debugging Strategy

### Reductive Strategy (Bugs and New Features)

**Always simplify first**: When fixing bugs, implementing new features, or refactoring, always first simplify and reduce code.

- Default approach: Try to achieve the result by removing or simplifying existing code
- Only add code when: Simplification failed OR user explicitly gave permission to add code

### User Testing Instructions

When asking the user to test something, give the next step for **both** outcomes — "If SUCCESS → X", "If FAILURE → Y" — including what to check or report.

## Scientific method debugging

Procedure: `.agents/skills/spec-debug-runtime/SKILL.md`. Bug-class library: `.agents/skills/spec-debug-runtime/references/patterns.md` (new entries go through `meta-learn-lessons`). This rule holds only the always-on parts above.
