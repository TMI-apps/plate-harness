---
paths:
  - "**/supabase/functions/**"
  - "cloud-functions/**"
---

# Cloud / Edge Functions

## Where functions live

- **Supabase Edge Functions:** `supabase/functions/<function-name>/index.ts`, one folder per business capability; shared code in `supabase/functions/_shared/`. This repo ships none yet.
- **Other runtimes** (Cloud Run, Railway, …): `cloud-functions/<service-name>/`. The deploy model below applies to `supabase/functions/` only.
- Rate limiting: this repo has no limiter and no rule for one. The first function that needs it gets its design in that lap.

## Deployment model

**Previews use a separate staging Supabase project; production has its own** (`documentation/DOC_CLOUDFLARE_WORKERS.md` § Staging backend).

- Frontend code deploys separately per branch (production vs each preview).
- Edge Functions deploy manually per project (`supabase functions deploy <name> --project-ref <ref>`). Deploy to staging while the PR is open and to production only after the PR merges; a production deploy affects every user at once.
- No automated testing or rollback for functions — keep the previous version's source in git so a redeploy restores it.
- Deploy functions yourself when a change requires it, and verify the deploy succeeded.

**Consequence:** Edge Functions are more fragile than frontend code in this architecture.

## When to use an Edge Function

Default to frontend logic: it gets a preview per branch, fails in isolation and rolls back with a revert. Use an Edge Function only when the logic cannot run in the client:

1. **Security-critical operations** the client cannot be trusted with (privilege changes, payment processing).
2. **Server-only capabilities:** calls that need a secret key. Research a new third-party API first (`.claude/rules/api-integration.md`).
3. **System events** with no user session. Supabase Auth lifecycle is handled by database triggers, not Edge Functions.

Aggregation, user-initiated writes, transformations and notifications stay in the frontend: atomic work goes through an RPC or a single SQL statement, and RLS validates the write.

## Testing and release

- Test locally first (`supabase functions serve`). Then deploy to staging and test on the PR preview. Write down each function's test procedure next to it.
- **Release validation gate:** before production (`.claude/rules/git-workflow.md` § Mode behavior table → **production**), required CI checks are green, the manual happy path and key error paths are done, and any in-scope Edge Function behavior was re-tested against the currently deployed function version.
