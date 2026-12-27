# React performance patterns (Vite SPA)

Read by [`spec-optimize-performance`](../SKILL.md) § Steps 4 for stack-native fixes. The rule files live in [`../rules/`](../rules/): find the symptom in the index and read only the matching files, then apply them with repo conventions (`@/` imports, feature layers, TanStack query keys).

**Server state:** TanStack Query — `documentation/DOC_TANSTACK_QUERY.md` and `architecture` rule § Plain optimistic + server-canonical response. SWR and Next.js patterns do not apply to this repo. **Human overview:** `documentation/DOC_REACT_PERF.md`.

## Rule index (by priority)

| Priority | Prefix | Symptom | Rules |
|----------|--------|---------|-------|
| CRITICAL | `async-` | Waterfalls in services, hooks, Worker handlers | `parallel`, `defer-await`, `cheap-condition-before-await` |
| CRITICAL | `bundle-` | Bundle size, lazy routes, third-party scripts | `barrel-imports`, `lazy-routes`, `preload`, `defer-third-party` |
| HIGH | `worker-` | Slow Worker handlers | `parallel-fetch`, `hoist-static-io` |
| MEDIUM-HIGH | `client-` | Duplicate requests, scroll listeners, localStorage prefs | `tanstack-dedup`, `passive-event-listeners`, `localstorage-schema` |
| MEDIUM | `rerender-` | Re-render bugs, unstable references, effect misuse | `no-inline-components`, `derived-state-no-effect`, `move-effect-to-event`, `functional-setstate`, `simple-expression-in-memo` |
| MEDIUM | `rendering-` | Long lists, list jank | `content-visibility`, `conditional-render` |
| LOW-MEDIUM | `js-` | Mutating sorts | `tosorted-immutable` |

## Upstream

Adapted from [Vercel React Best Practices](https://github.com/vercel-labs/agent-skills) (MIT). Next.js / RSC / SWR rules were dropped; Vite + TanStack + Workers mappings added. Re-vendor upstream only into `documentation/vendor/` if refreshing. **Do not** add a compiled or nested `AGENTS.md` under `.agents/skills/` — it would load on every agent turn.
