# Scientific-method debugging — guardrails

Read by [`spec-debug-runtime`](../SKILL.md) § Steps, which is the procedure. This file holds the guardrails each step works within. The goal is to reduce uncertainty with evidence, not to patch around symptoms.

**Who does what.** The owner does not edit code. The owner performs actions in the app, pastes or filters console logs when the agent cannot read them, and acts in external dashboards the agent cannot reach. The owner confirms a fix at Stop 2 ([`loop-verdict`](../../loop-verdict/SKILL.md)); never claim a fix the owner hasn't seen, and say what was verified and what was not.

## Intake

Fill these from the chat before editing code. Ask in one message only for the ones that are missing; if anything is still unknown, proceed on a stated assumption.

| Slot | Content |
|---|---|
| Where tested | Local dev / preview URL / production / other |
| Repro steps | Numbered, minimal |
| Expected vs actual | One line each |
| Since when | Always / after a recent change / unknown |

## Before the first hypothesis

1. **Environment frozen:** which runtime, branch, deployed build, Supabase project ref, account, browser session and flag state is being exercised. If unknown, prove it first; never assume it from memory.
2. **Recent-change audit:** the files, migrations, PRs, config changes, deploys or dashboard edits that touched the failing surface or a shared dependency.
3. **Pattern lookup:** search [`patterns.md`](patterns.md) for symptom strings, error codes, subsystem names and recent-change terms. A match joins the hypothesis set with a falsifier; otherwise note the tokens searched. Search again when new tokens turn up.
4. **Layer alignment:** which layer the evidence points to (UI state, client request, API / Edge, database / RLS, external service, deployment / config), and whether the next step aims at that layer.
5. **UI issue?** Look at structure before behavior: the component and DOM hierarchy, the props, context and refs passed through it, CSS inherited from parents and global styles, overflow and stacking contexts (any overflow other than `visible` creates one), z-index and positioning, provider mismatch.

## Guardrails for every evidence loop

- **Each turn narrows.** State what uncertainty the turn removed. If the next step would not cut the remaining space roughly in half, choose a better one. Every step maps to one link of the event chain.
- **Hypotheses must be decidable.** Design them so one observation tells them apart. Include a configuration cause when the error involves auth, permissions, RLS, keys, URLs, quotas or dev / prod differences, and a recent-change cause when the bug followed a refactor, migration, deploy, dashboard edit, dependency bump or environment split.
- **Smallest piece first.** Start from the smallest testable piece (function, hook, component, API call), and do not change several layers at once. Before running any check, decide what each outcome will mean and what the next step is.
- **Cross-surface failures point down-stack.** When independent user actions fail across several flows that share a dependency, inspect that dependency's health and logs before adding application-level guards.
- **Instrument at the layer the evidence points to.** Uncertain client state → component state and events. Correct client state but a bad request or response → the service boundary. Shared DB / Auth / Storage / Edge → server, database, dashboard or MCP logs before more client logs. Logs carry everything needed to falsify a hypothesis (raw API input and output where needed, no secrets).
- **Localhost instrumentation has scope.** Browser logging to a local endpoint only works when the exercised app can reach it. For a hosted runtime use server-side logs, existing telemetry, MCP logs or instrumentation that is safe to deploy.
- **Stop editing after layer refutation.** When evidence moves the cause outside the layer being edited, stop adding mitigations there. Revert or remove the changes of every rejected hypothesis; keep only what the evidence supports or what improves observability.
- **Do not outsource an app-owned failure.** External instability may be a hypothesis, but it competes against request shape, auth path, RLS, schema, config and recent changes.
- **Supabase stack.** For auth, RLS, Storage and Edge Function errors, include hypotheses about the JWT or session, policies, bucket policies and request shape (`security` and `database` rules).
- **Verifying a fix:** compare before and after evidence on the same code path.

## Cursor Debug Mode

Applies only when a system reminder contains "DEBUG MODE" with a provisioned server endpoint, log path and session id. Then use that logging, not `console.log`; the agent reads the log file itself.

- One structured JSON payload per entry: `sessionId`, `runId` (for example `run1`, `post-fix`), `hypothesisId`, `location`, `message`, `data`, `timestamp`.
- Wrap each log in `// #region agent log` / `// #endregion`.
- 2–6 log points, at most 10; needing more means the hypotheses are too wide.
- Clear the log file before each reproduction run.
