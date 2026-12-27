# Debug pattern library

Searchable reference for `.agents/skills/spec-debug-runtime/SKILL.md`.

Use this file as a **lookup table**, not prose to skim. Search for exact symptom strings, Postgres error codes (`42501`, `42703`, `42P10`, `08P01`), HTTP/CORS tokens, subsystem names (`RLS`, `JWT`, `Edge Function`, `storage`), framework messages (`Maximum update depth`), and names from recent migrations or refactors.

Add new patterns at the bottom as they prove reusable across incidents. Each entry has the shape symptom class → likely causes → discriminator question (Key question) → first diagnostic move (Debug approach), plus search tokens. Quality gate: it names a bug class, not one incident, and its key question tells it apart from the neighbouring patterns. This file is protected: an entry is written through [`meta-learn-lessons`](../../meta-learn-lessons/SKILL.md) after the owner's yes.

---

## React: Maximum update depth exceeded

- Almost always: an object (not primitive) in a useCallback/useEffect dependency array
- Check: useMutation/useQuery return objects (unstable), Context values (unmemoized), inline objects
- Key question: "Is a callback being passed to Context via setState?" (classic loop pattern)
- Debug approach: Log which dependency actually changed using refs, don't guess
- Tokens: `Maximum update depth`

---

## Auth: Protected route redirects before role loads

- Symptom: A guarded route redirects to the fallback on page refresh although the user has the right role; a redirect flash, or a wrong redirect.
- Root cause: the auth `loading` state becomes `false` before the role is fetched. The effect that fetches the role runs on mount while `user` is still `null` and ends loading early, so the route guard renders and redirects before the role is known.
- Key question: "Is the loading state being set to false before the initial session check completes?"
- Debug approach: Track when `loading` changes to `false` relative to when `user` is set and when `userRole` is fetched. Use a ref to track if initial session check has completed before allowing `loading` to be set to `false` for null/anonymous users.
- Tokens: route guard, refresh, redirect flash, role

---

## PowerShell: `&&` chaining fails immediately (parser error)

- Symptom: Shell command fails instantly with `The token '&&' is not a valid statement separator`
- Root cause: The shell is **Windows PowerShell** (Cursor terminal); bash-style `&&` is invalid there. Git Bash (Claude Code Bash tool) accepts `&&` — this pattern does not apply
- Fix (PowerShell): Chain with `;` and check `$LASTEXITCODE` after each step, or run separate Shell tool calls
- Example: `pnpm build; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; pnpm validate:structure`
- SSOT: `documentation/DOC_WINDOWS_SHELL.md` § PowerShell
- Tokens: PowerShell, `&&`, parser, Windows

---

## PowerShell: command hang or missing exit code (Cursor/hooks)

- Symptom: Commands like `pnpm type-check`, `pnpm lint`, or `pnpm test` appear to hang indefinitely in PowerShell/Cursor, especially in hooks or scripts
- Root cause: PowerShell doesn't always propagate exit codes correctly. Commands may fail but PowerShell returns 0, causing Cursor to wait indefinitely for a clear termination signal
- Key question: "Is the command actually hanging, or is Cursor waiting for an exit code that never comes?"
- Debug approach: Exit code handling patterns: `documentation/DOC_WINDOWS_SHELL.md`. Add explicit exit code handling: `command 2>&1; if ($LASTEXITCODE -ne 0) { exit 1 }` for PowerShell, or `command || exit 1` for bash scripts
- Tokens: PowerShell, `$LASTEXITCODE`, hook, stale

---

## React Fast Refresh: context hook throws during HMR

- Symptom: Context hook throws "must be used within Provider" error during hot reload, but works fine on full page refresh. Error disappears after refresh.
- Root cause: React Fast Refresh temporarily unmounts providers during hot reload while components using the context are still rendering, causing context to be undefined
- Key question: "Is this error only happening during hot reload in development mode, not on full refresh?"
- Debug approach: Make context hook return a safe default in development mode instead of throwing. Check `import.meta.env?.MODE === 'development'` and return fallback context. Still throw in production to catch real bugs.
- Tokens: Fast Refresh, HMR, Provider

---

## Postgres: invalid UUID — array index passed as id

- Symptom: Database error "invalid input syntax for type uuid: '1'" or similar when saving records with foreign key relationships. Error occurs when creating linked records (files, messages, etc.).
- Root cause: Passing stringified array index (`String(index)`) instead of actual UUID from object. Common in `.map()` callbacks where index is mistakenly used instead of object ID property.
- Key question: "Is the ID being passed the actual UUID property from the object, or a stringified array index?"
- Debug approach: Check where ID is set in event handlers - verify it uses `(object as TypedObject).id` or `object.id`, not `String(index)`. Log the value being passed to identify if it's a numeric string vs UUID format.
- Tokens: `uuid`, `invalid input syntax`

---

## CORS preflight: custom header not allowed (generic Failed in UI)

- Symptom: Browser console shows "Request header field X-Header-Name is not allowed by Access-Control-Allow-Headers in preflight response" but frontend only shows generic "I encountered an error: Failed" message. Request fails before reaching server.
- Root cause: Edge function CORS configuration doesn't include custom headers being sent by frontend. Preflight OPTIONS request fails, causing fetch to throw generic error that gets truncated to just "Failed".
- Key question: "Is every custom header the frontend sends listed in the Edge Function's Access-Control-Allow-Headers?"
- Debug approach: Check browser Network tab for OPTIONS preflight request - verify which headers are being sent vs allowed. Check the Edge Function's CORS configuration (shared code lives in `supabase/functions/_shared/`) - ensure all custom headers match exactly (case-sensitive). Improve frontend error handling to detect network/CORS errors and show clearer messages.
- Tokens: `CORS`, `OPTIONS`, `Access-Control-Allow-Headers`, preflight

---

## Git on Windows: env.exe signal pipe Win32 error 5

- Symptom: `git commit` fails with `env.exe: *** fatal error - couldn't create signal pipe, Win32 error 5` when run from Cursor's terminal/agent, but works on another PC or from external terminal.
- Root cause: Win32 error 5 = ACCESS_DENIED. Primary confirmed cause: Cursor's sandbox restricts pipe creation when running terminal commands, blocking env.exe from spawning. Other possible causes: antivirus blocking spawn; user account lacks permission; Git for Windows issue.
- Key question: "Does the commit work with full permissions or from an external terminal?"
- Debug approach: For Cursor agent: request full permissions when running git commit. For manual commits: use external terminal. If still failing: check AV exclusions, Group Policy.
- Tokens: `env.exe`, `signal pipe`, Win32 error 5

---

## Stale closure / setState callback race (generic)

- Value read from a closure or computed inside an async callback is used before it runs; or Handler A sets state, Handler B runs before React flushes and reads stale state.
- Key question: "Is the value built synchronously and passed in, or only available inside a callback? Does the next handler receive the updated value or a stale snapshot?"
- Debug approach: Build values synchronously before async calls; pass updated data forward explicitly; use refs for cross-handler communication. In loops, pass a getter (`getX: () => liveValue`) instead of a snapshot.
- Examples: Form submit clears values; data shows in the UI but disappears after save or reload; an async function copies state into a local variable, updates React state through callbacks, and returns the stale local copy; a component reads only state and ignores the id in the URL, so it creates a new resource while the routing effect is still loading the existing one (use the URL param as fallback); sequential operations revert an earlier status because handler B read state before React flushed handler A's update.
- Tokens: stale closure, setState, async, `useParams`, race

---

## Code vs DB schema mismatch (generic)

- Code expects a column, constraint, or table name that no longer exists (or vice versa), usually after a migration.
- Key question: "Did migrations run on this environment? Do column names, constraint names, and ON CONFLICT clauses match the current DB schema?"
- Debug approach: Check migration files; query `information_schema.columns` for the affected table; verify constraint names; run missing migrations. Watch for staging/production drift.
- Examples: `42P10` "no unique or exclusion constraint matching the ON CONFLICT specification" after a migration changed a primary key or unique constraint the upsert still names; "column X does not exist" in one environment but not another; trigger references a dropped column.
- Tokens: `42703`, `42P10`, `ON CONFLICT`, migration drift, RLS

---

## Order of operations — async sequencing (generic)

- Client or server performs step B before step A has persisted, causing a foreign key violation, missing record, or stale read.
- Key question: "Is the dependent operation guaranteed to run after the prerequisite has fully committed, not just after the async call returns?"
- Examples: insert of a child record before parent is saved; invoking a function with an ID before the row exists; clearing dirty state after navigation instead of before.
- Debug approach: Defer dependent calls until after the prerequisite's success callback; return the DB-generated ID from create operations and thread it forward rather than using a client-generated ID.

---

## Mobile: layout OK in DevTools but broken on a real phone

- Symptom: Fixed bottom UI, full-height shell, or login layout looks correct in Chrome DevTools device mode at the same CSS width, but is clipped, scrolls wrong, or misaligned on a physical Android/iOS device. Mobile OAuth may work on desktop localhost but fail when opening `http://192.168.x.x:N` on the phone.
- Root cause: DevTools emulates width only — not visible viewport height (`100vh` vs browser chrome), system nav bars, virtual keyboard, or IdP redirect rules for LAN IPs vs localhost.
- Key question: "Was this verified on a physical device using the SSOT URL pattern (adb reverse + localhost on Android, or tunnel/preview on iOS)?"
- Debug approach: Read **`documentation/DOC_MOBILE_LOCAL_DEV.md`** before closing the issue. Do not ship viewport or mobile-login fixes on DevTools-only evidence. For Android + Supabase/Google OAuth locally: `adb reverse tcp:N tcp:N` and open `http://localhost:N` on the phone — not the LAN IP.
- Tokens: mobile, DevTools, adb reverse, viewport, OAuth, 100vh, keyboard

---

## Git (A/B only): Promote fails — main is not an ancestor of develop

- Symptom: `promote-to-production.yml` fails at "Verify fast-forward preconditions" with `main is not an ancestor of develop`. Local `git diff origin/main origin/develop` may show only small deltas while history is forked.
- Root cause: Same logical change landed on **`main`** and **`develop`** as **sibling commits** (common in Model B: squash PR merged to `main` while an equivalent commit was pushed to `develop`).
- Key question: "Does `git log --oneline --graph origin/main origin/develop` show two branches after one parent?"
- Debug approach: Reconcile on `develop` (`git merge origin/main`, push, green CI), then re-run promote — SSOT `.agents/skills/loop-ship/references/modes-ab.md` § Ancestor failure. On PowerShell, verify `merge-base --is-ancestor` with `$LASTEXITCODE` alone.
- Tokens: promote, ancestor, Model B, fast-forward, develop, main

---

## Persisted client state cleared on logout

- Symptom: a feature that restores state (last route, last opened item, preferences) works after closing and reopening the window, but not after logout and login.
- Root cause: the logout cleanup removes localStorage keys that were meant to survive it. Per-user keys usually should persist unless there is a security or privacy reason to clear them.
- Key question: "Which keys does the logout path clear, and should each of them survive a logout?"
- Debug approach: compare the stored keys after close / reopen with those after logout / login.
- Tokens: localStorage, logout, persist

---

## Add other patterns here as they're discovered.
