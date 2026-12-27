# Lens briefs — meta-audit-harness

Lens subagents don't see the chat, so each prompt is self-contained: the question below, the paths to read for it, and the `harness_scan` facts (`node .agents/skills/meta-audit-harness/scripts/harness_scan.cjs`). Every lens is **read-only** and returns findings only, a few lines each: `tier | where (file and heading) | issue | suggested fix | owner`. The agent decides how many subagents the audit needs: several lenses can share one for a small change, and a lens reads only the files its question concerns, not the whole harness. Ownership and tiers: [`coherence-audit.md`](coherence-audit.md).

## Coherence lenses

| Lens | Question | Reads |
|---|---|---|
| Overlap | Which skills could correctly fire on the same request, and does each pair's § Not for (or an ordering rule in `router/references/tiebreaks.md`) settle it? Which skill bundles two primary outcomes or lacks a "not for"? | Skill descriptions and § Not for, the router |
| One home | Which concept, table or checklist is stated in more than one file, and which file should own it? Which link points at a copy or at nothing? | The files the scan or the change points to |
| Conflicts | Does any instruction contradict another on a sensitive action (commit, push, protected files, when to ask)? Does the router map one situation to two stages, or leave a skill unlisted? | Rules, the loop skills' Edges and Steps |
| Handoffs | Does each skill's output match what the next one says it takes in? Is any skill unreachable from the router, or silent about what comes next? Does `loop-map.md` still match the edges? | Edges tables, `loop-map.md` |
| Triggers | Could two agents agree, on a concrete message, that this "use when" or "if" clause fired? Flag clauses that hand the judgment over with no observable signal ("when relevant", "as needed", "when working with X") in descriptions, routing lines and handoffs; a clause tied to a user phrase, an artifact or a loop stage is fine. | Skill descriptions, routing lines |
| Catalog | Does each rule's `paths:` frontmatter agree with its `AGENTS.md` catalog row and section? Is any rule `@`-imported and so loaded twice? What does each tool really load (Claude Code: the rules directly; Cursor: the `.mdc` mirrors; other agents: `AGENTS.md` alone)? | `.claude/rules/*`, `AGENTS.md`, `CLAUDE.md` |
| Orphans | Which files does nothing link to, and are they outside content ([`foreign-content.md`](foreign-content.md))? | Scan `orphanCandidates` |

## Context-cost lens

One question per always-loaded file, then per skill the audit targets: what would a capable model lose if this passage were gone? Method, protected kinds of text and the report: [`context-cost.md`](context-cost.md). The scan gives the always-on bytes against the enforced ratchet.

## Before a large edit

For a restructure across many files, capture the content first so the verifier has ground truth: per file, a list of its atomic units (each trigger, instruction, table and link) with a stable id. For a small change the removed lines of the git diff serve as that list.

## No-loss verifier (runs AFTER edits — the critical pass)

Inputs: the **pre-edit content ledger** (path given by the main agent; for a small change, the removed lines of the diff), the **git diff** of this change, and the current files. The verifier never saw the editing conversation.

For **every unit id** in the pre-edit ledger, classify:

- **PRESERVED** — still present in the same file.
- **MOVED → `path`** — relocated to its named SSOT owner; verify a link remains at the original location.
- **DROPPED (reason)** — intentionally removed; the reason must be present in the change notes / approved at the gate.
- **MISSING** — none of the above (unaccounted for).

Return a coverage report:

```
NO-LOSS COVERAGE
  PRESERVED: n
  MOVED:     n   (list: id -> path)
  DROPPED:   n   (list: id -> reason)
  MISSING:   n   (list: id + last-known text)   <-- must be 0
```

If `MISSING > 0`, the pass **fails**: the main agent must restore each missing unit (or, with explicit user approval, reclassify as DROPPED) and re-run this verifier until `MISSING = 0`. Do not edit files yourself; report only.
