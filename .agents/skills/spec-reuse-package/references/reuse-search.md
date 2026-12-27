# Reuse search — what a good recommendation rests on

Read by [`spec-reuse-package`](../SKILL.md) § Steps, which is the procedure. Adding a package is an owner stop (`agent-behavior` § When to ask: new dependency); this skill stops at the recommendation and never installs or writes adapted code.

Two failure modes this guards against: **anchoring** on the first plausible result (stars and a nice README are not maintenance or fit), and **stale recall** of "the popular library for X". Verify live; search from two or three angles (a name you suspect, a generic description, what the ecosystem's own docs recommend) before settling.

## Worth a search?

This is the outside look (rung 4) of [`spec-research-problem`](../../spec-research-problem/SKILL.md) for one question: does a package or public pattern cover this subsystem. The test below decides only whether that look runs; how deep the lap looks otherwise is decided there.

Search only when building it would be real, nontrivial effort **and** it is unclear whether current dependencies or the platform already handle it. Good candidates: auth flows, payment and webhook integrations, parsers for known formats, rate limiters, job queues, non-trivial data structures or algorithms, protocol and API clients, UI with real interaction complexity (rich text, virtualized lists, drag and drop). Not candidates: product-specific business logic, thin one-off wrappers, anything a dependency would cost more than the 20 lines it replaces.

## Judging a candidate

- **Maintenance:** last release, issue and PR velocity, archived or "unmaintained" notes, the registry's own status flags and download trend.
- **Trust beyond stars:** referenced by the ecosystem's official docs or by more than one independent source.
- **The thing itself:** readable code, a sane API, tests — not only the README.
- **Footprint:** transitive dependencies and surface area relative to the problem.
- **Pattern candidate** (nothing packages cleanly): open a specific real implementation; never recommend from memory of "project X does this".
- **License:** read this project's own posture (`LICENSE`, the manifest's license field). For a closed project a copyleft license (GPL, AGPL) is a real cost, not a footnote; say so when unsure.

## The recommendation

- One clear winner → say so with a short reason; don't invent alternatives to fill a shortlist.
- Otherwise 2–3 options, each as what it **wins** and what it **costs**.
- "Build it ourselves" stays the baseline: when every candidate's costs match or outweigh its benefits, say that.
- A pattern recommendation is prose plus a link to the source (repo and path); no pasted code.
- A few lines per candidate. It saves planning time; it is not a research report.
- **Where it goes:** the plan's Conflict & compliance (reuse / packages). A license or coupling choice that is a product fork goes to `DECISIONS.md` through [`loop-plan/references/fork-checklist.md`](../../loop-plan/references/fork-checklist.md).
- **Scope:** this project's dependencies and code, then public sources. Not other private repos.

**Order when several checks apply:** this skill (reuse or custom) → [`loop-plan/references/research-api.md`](../../loop-plan/references/research-api.md) if a vendor contract still needs research → [`loop-plan/references/review-precedent.md`](../../loop-plan/references/review-precedent.md) on the chosen approach. Tiebreaks: [`router/references/tiebreaks.md`](../../router/references/tiebreaks.md).
