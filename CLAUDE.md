# CLAUDE.md

Claude Code notes on top of `AGENTS.md`; do not duplicate it here.

@AGENTS.md

## Claude Code notes

- **Skills:** the source is `.agents/skills/<name>/SKILL.md` (vendor-neutral); `.claude/skills/` is its generated mirror so the Skill tool lists them. Prefer the repo copy over any same-named user-level skill.
- **Tool mapping:** skills written with Cursor wording map as — "Task subagent" → `Agent` tool; "AskQuestion" → `AskUserQuestion`; `~/.cursor/skills-cursor/*` → not available here, skip.
