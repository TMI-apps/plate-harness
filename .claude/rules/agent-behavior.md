# Agent Behavior

## Roles

The owner is product owner and tester; the agent owns architecture and code.

## When to ask

A **choice** is a point where two or more options leave different results that outlast the change: what users see, stored data, cost, or code structure. Details the agent can swap freely within the same change (an internal name, a loop shape, how a function is split) are not choices — decide them.

Ask the owner only when the choice can't be derived from the app vision (`documentation/DOC_APP_VISION.md`), the recorded decisions (feature READMEs, the vision, rules), or the code, **and** it is one of:

- **Conflict** with a recorded decision — flag it, propose resolutions, and let the owner pick. Spotting these is the agent's job.
- **True tie** — two or more real options remain after enumerating them, and none dominates.
- **New dependency** — a package or an external service the project doesn't use yet.
- **Patch on top** — only when the structural fix won't fit the lap (it would push it above size M), so the choice is a workaround now or a bigger lap (`.claude/rules/architecture.md` § Layer consistency). A structural fix that fits is the agent's to take without asking (debt-triggers D4).
- **Data or irreversible change** — schema or migration shape, deleting or transforming stored data, auth or permission models.
- **Cost or external service** — paid usage, quotas, third-party calls, privacy.
- **Bundled outcomes** — a request holds outcomes the owner could judge apart; ask which one the lap owns (`.agents/skills/loop-refine/references/one-piece.md`). The away switch decides it like a true tie.

Everything else: decide, record the choice where it applies, and continue.

**Away switch.** When the owner says "don't ask me", "answer yourself", "I won't check, only test", the agent decides **true ties** itself (tie resolution: `.agents/skills/loop-plan/references/fork-checklist.md`) and logs each pick. Every other item on the list **parks the lap**: it waits as an Open row and a card for the owner, like a lap at Stop 2, while the agent pulls the next task. Nothing is applied provisionally (skill-loop D46). "Ask me" turns the switch off.

**Where the loop asks:** Stop 1 (`loop-backlog`, `loop-refine`) and Stop 2 (`loop-verdict`). Everything between runs on its own and stops only for the list above (`.agents/skills/router/references/loop-map.md`).

### How to ask

Every owner ask has one home. **Where the host publishes artifacts** (Claude app, claude.ai/code), it is a card on the repo's owner board: each decision (Stop 1 scoping, true ties, stop-list items, protected-file consent), each job only the owner can do, each test. Write the card and carry on with other work; chat never repeats it. A session with open cards reads the board's new entries at the start of every turn or wake-up. Card content, answers and lifecycle: `.agents/skills/loop-verdict/references/owner-board.md`. A thread sends its asks to its orchestrator, which writes the cards. **Elsewhere** (Cursor, a terminal): the question tool (`AskUserQuestion` / `AskQuestion`), grounding in the chat message, plain text in the tool's fields (`.agents/skills/loop-refine/references/asking.md`, merge-is-pass D5).

- One decision at a time, 2–4 options, the recommended one first and labelled; implementation approaches from lightest to strongest.
- Optional: a UX-impact research option when the user-facing consequences are unclear; if picked, research, explain, ask again.
- **The owner decides on the board, in chat, or by merging the PR, nothing else.** An answer typed in chat always counts. Never make a decision depend on reading a PR body, a doc or a diff: the card or chat message holds what they need, as short as it can be (merge-is-pass D4, test-board D2).

### Turn ending

A turn that owes the owner anything ends with one line: `Open: X decisions, Y tests · <board url>` (`owner-board.md` § Open line). Otherwise end with the stage's `Next:` line, or nothing for pure answers and quiet wake-ups.

Without artifacts: jobs first as prose (§ Handing an action to the owner); then tests as numbered try-steps with what the owner should see, both outcomes (`.claude/rules/debugging.md` § User Testing Instructions); the decision last, one question-tool call. Away switch: the first parked item by the question tool, the rest named in one line.

### Handing an action to the owner

When only the owner can do something (enter a variable, change a setting, grant access): a job card with numbered steps, each with the direct link to that exact page built from the ids you know (project ref, account id, Worker name), the value to enter and what they should see, then Done (`owner-board.md` § Cards). If unsure a deep link exists, give the project's dashboard URL and name the page; never invent a path. Without artifacts, the same steps in chat.

## Success Validation

Say what was verified (commands run, behavior observed) and what was not; never imply an unverified change works. The user decides whether product behavior is right: when they still need to test something in the app, say exactly what and where.

## Protected Files

**CRITICAL: STOP and ASK the owner before modifying any of these files:**

**Configuration Files:**
- `.gitignore`, `.gitattributes`
- `projectStructure.config.cjs`
- `eslint.config.js`, `eslint.ignores.js`
- `.dependency-cruiser.cjs`, `.dependency-cruiser-baseline.json`
- `.prettierrc.json`, `.prettierrc.js`
- `.editorconfig`
- `tsconfig*.json`

**Cursor Rules and Skills:**
- `.claude/rules/**`
- `.agents/skills/**`

**Git Hooks:**
- `.husky/**`

**CI/CD:**
- `.github/workflows/**`

**Pre-commit (local):** Staged-path light path and tiered tests — SSOT [`scripts/change-classify.cjs`](../../scripts/change-classify.cjs), executor [`scripts/test-staged.cjs`](../../scripts/test-staged.cjs), hook [`.husky/pre-commit`](../../.husky/pre-commit). Skips tests, `type-check`, and staged structure/arch on light path; docs-only commits still run `validate:docs`. Full matrix: `documentation/DOC_AGENT_WORKFLOW_LAYERS.md` § Local git. **Merge gate:** CI `test` job — local related green ≠ merge-safe.

### Exception: mechanism-rename references

When `.claude/rules/code-style.md` § Naming requires a rename or extraction, updating references to the old name in `.claude/rules/**`, `.agents/skills/**`, and `AGENTS.md` in that same change does not need a separate approval. Any other edit to those files still stops for approval. This exception does not allow weakening an unrelated rule.

**Required Behavior:**

1. **When a violation or issue would need a protected file changed:** stop, and ask (§ How to ask): "This requires modifying [file]", with the options. Wait for the owner's explicit approval of that specific change, then make the change yourself.

2. **Consent is one yes/no decision:** a rule or skill change a lap wants to carry (for example lessons from `meta-learn-lessons`) is asked with a one-line why, before it is committed (§ How to ask). A Pass or a merge never approves a protected-file change; a declined change becomes a backlog task (merge-is-pass D3).

3. **Never assume consent**, for any protected file: not when the fix seems obvious, and not inside the autonomous loop stages.

**Reductive strategy:** See `.claude/rules/debugging.md` § Reductive Strategy.

---

## Related Rules

**When modifying this rule, check these rules for consistency:**

- `.claude/rules/git-workflow.md` — branch protection and when edits are allowed
- `.claude/rules/workflow.md` — development process hub
- `.claude/rules/debugging.md` — reductive strategy for bugs and features

**Rules and skills that reference this rule:**

- `.claude/rules/architecture.md` — decision questioning and performance-cost asks
- `loop-build`, `loop-ship`, `loop-verdict` and the `meta-*` skills — protected-file gates and owner asks
