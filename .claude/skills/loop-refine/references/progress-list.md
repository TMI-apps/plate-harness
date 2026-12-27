# Progress list

How [`loop-refine`](../SKILL.md) shows the owner where Stop 1 stands while it runs. Refine reads, checks and drafts for a while before the owner hears anything; a short list in the host's task tool lets them see what is happening and what was skipped. Adopted from Compound Engineering `ce-brainstorm` § 0.4 workflow spine (v3.38.2) (refine-progress-retitle D2, D3).

## Make it at step 1

Use the host's task tool (Claude Code: `TaskCreate` / `TaskUpdate`; Cursor: the to-do list). If the host has none, skip the list: never imitate one in chat. The list, in order (the step numbers tell you when to tick an item; they are not part of its name):

1. Read what already exists (step 2)
2. Draft the brief (steps 4–5)
3. Check claims against the code (step 7)
4. Size it (step 8)
5. Check the brief is ready (step 9)

Step 1 makes the list and needs no item. Add a conditional item only when its condition comes true (hosts that can't insert put it at the end): `Pick one piece` (step 2 finds a bundle), `Reproduce the bug` (step 2, research at the spot), `Settle open questions` (step 6 has a question left).

## Keep it true

- Mark an item in progress when its step starts and done when it ends.
- A step that won't run is never just ticked: rename it to name the skip (`Skipped: no claims to check`), then mark it done. The renamed item is the explanation; it adds no chat line.
- Name every item verb first, five words or fewer, by the outcome the owner can hold you to, not by step number or tool.
- Under [`loop-orchestrate`](../../loop-orchestrate/SKILL.md) the thread keeps its own list; the owner sees it in that session.
