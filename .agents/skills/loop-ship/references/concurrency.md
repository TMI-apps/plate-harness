# Concurrency — other threads on the same checkout

Used by [`loop-ship`](../SKILL.md) § Steps 2. One lap normally lives on its own branch (a worktree under Model C), so smoke here means something is wrong. Under Model B, where sessions share `develop`, prefer one active agent per checkout.

## Smoke signals

Before a version or changelog edit, a commit or a push, the working tree is **unstable** when any of these shows:

- Modified or staged files this thread did not touch, or a `git status` or diff that changes between two fresh reads.
- Hunks or files outside this lap's scope.
- `package.json` or `CHANGELOG.md` with concurrent edits, conflict markers, or content that no longer matches the full diff.
- A hook or commit failing on files outside this thread's work.
- A push that is no longer fast-forward, with no single-writer explanation from this thread.
- Firm knowledge that another agent session is active on the same branch and checkout.

With smoke present, do not bump the version, write changelog entries, commit or push until the owner has chosen.

## The owner's choice

Ask once, as one decision ([`loop-refine/references/asking.md`](../../loop-refine/references/asking.md)), saying what you observed. The four options:

1. **Pause shipping.** Stop before version, changelog, commit and push, and wait until the owner says to continue.
2. **Bundle.** Read `git status` and the full diff again from disk and ship the branch as one increment: the commit, changelog and version ([`commit-standards.md`](commit-standards.md) § Semantic Versioning) describe everything that lands. The snapshot is jointly owned, and the summary says so.
3. **Stash lane.** Only when the owner confirms the other thread is paused: `git stash push` with a clear message (include untracked files where needed), ship this lap on the clean tree, then `git stash pop`. A conflict on pop stops the work and is reported; nothing is discarded. Afterwards, say when the other agent can resume.
4. **Re-check later.** Stop now and ask the owner to re-run the ship stage once the other thread is idle. Don't sleep or poll: a timed wait proves nothing about the tree. On the re-run, read status and the full diff again; continue without widening scope only if the smoke is gone and the tree holds this lap's work alone, otherwise ask again.

The agent cannot stop another agent. Options 3 and 4 rest on what the owner states, or on a clean second read from disk, never on an assumption.

## Bundle mode

When the owner asks to ship everything on one checkout ("bundle", `/bundle-ship`, `/finish-all`), the request is the choice: skip the four options, snapshot the full tree, say what will land, make one commit whose changelog and version cover all of it, and push in the same turn. It needs the same branch and checkout (not worktrees or per-thread branches) and the other threads idle. Stop only if the tree changes between two fresh reads, a protected file or a secret must change, several `in-progress` tasks make the archive ambiguous, or the branch gate forbids the destination.
