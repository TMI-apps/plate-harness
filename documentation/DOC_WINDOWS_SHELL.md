# Windows shell rules and local environment

Read before the first command when the shell is PowerShell or Git Bash (trigger: `AGENTS.md` § Where things live). Cloud sessions (Claude Code on the web) and macOS/Linux machines run plain bash: § PowerShell and § Git Bash don't apply there. § Environment variables applies to every shell.

The owner's local machine is usually Windows: Cursor terminal = PowerShell; Claude Code Bash tool = Git Bash.

## PowerShell

**Applies when the shell is PowerShell** (Cursor terminal). In Git Bash use § Git Bash below.

### Command rules

- No Unix-style `&&` chaining
- No Unix-only flags like `rm -rf`
- Run commands as separate sequential calls (the agent executes them, not the user)

### Exit code handling

PowerShell does not stop when an external command (git, pnpm, node) fails, and `$?` is unreliable for them. Check `$LASTEXITCODE` after each one:

```powershell
command 2>&1; if ($LASTEXITCODE -ne 0) { exit 1 }
```

Use `exit $LASTEXITCODE` to keep the original exit code. Use it for long-running or noisy commands (`pnpm lint`, `pnpm arch:check`, tests, builds) and anything that may fail silently; Cursor can hang when a command prints errors but reports exit code 0.

### Output filtering

Never pipe straight to `Select-Object`: it triggers VS Code / Cursor network errors that crash the session. Pipe through `Out-String` first, capture to a variable first, or don't filter.

## Git Bash

**Applies when the shell is Git Bash** (Claude Code Bash tool on Windows).

- `&&` chaining and heredocs are fine.
- Fail explicitly: `command || exit 1`; check `$?` for the last exit code (same form as `.agents/skills/spec-debug-runtime/references/patterns.md`).
- Use forward slashes and POSIX paths (`/c/Users/...`); `/dev/null`, not `NUL`.

## Environment variables

- What may be a `VITE_*` value and where secrets live: `.claude/rules/security.md` § Secrets. Real values live in the local environment and CI; `.env.example` holds structure only.
- **Supabase:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (legacy name: `VITE_SUPABASE_ANON_KEY`). In code: `import { getSupabase, isSupabaseConfigured } from "@/shared/services/supabaseService"`.
- **Error-report tag (optional):** `VITE_APP_ENV` (`local`, `staging` or `production`) overrides the derived tag (`src/features/error-reporting/README.md` § Environment tag).
- **Airtable (optional; read by `scripts/airtable-*.js`, not the app):** `VITE_AIRTABLE_API_KEY`, `VITE_AIRTABLE_BASE_ID`, `VITE_AIRTABLE_TABLE_ID` (see `.env.example`).
- **Server-side secrets:** Edge Function secrets: Supabase Dashboard → Project Settings → Edge Functions → Secrets.
- **Hidden files:** some files (for example `.env`) are not visible to the agent. When an issue involves one, ask the user to confirm the relevant values or paste safe snippets (keys, not secrets).
- **Restarts:** say when the dev server needs a restart: after env var, dependency, Vite config, tsconfig or path-alias changes.
