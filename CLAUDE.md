# CLAUDE.md

Claude Code notes on top of `AGENTS.md`; do not duplicate it here.

@AGENTS.md

## Claude Code notes

- **Skills:** the source is `.agents/skills/<name>/SKILL.md` (vendor-neutral); `.claude/skills/` is its generated mirror so the Skill tool lists them. Edit the source; pre-commit refreshes the mirror. Prefer the repo copy over any same-named user-level skill.
- **Rules:** `.claude/rules/*.md` load natively (always, or by `paths:`); nothing to open by hand.
- **Tool mapping:** skills written with Cursor wording map as — "Task subagent" → `Agent` tool; "AskQuestion" → `AskUserQuestion`; `~/.cursor/skills-cursor/*` → not available here, skip.
- **Shell:** in PowerShell or Git Bash (Windows), read `documentation/DOC_WINDOWS_SHELL.md` before the first command; plain bash (cloud sessions, macOS, Linux) needs nothing extra.
