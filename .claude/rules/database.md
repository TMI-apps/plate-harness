---
paths:
  - "**/migrations/**/*.sql"
---

# Database Migrations Best Practices

## Overview

Database migrations must be safe for both fresh database resets and incremental updates. All migrations should be idempotent and handle edge cases gracefully.

**This rule covers SQL under a `migrations/` directory** (this fork: `supabase/migrations/`). It does not define how the React app reads or writes data. Another database product is a different rule. Do not copy these migrations into that product so this rule will load.

---

## Scope and layer boundaries

| Layer | Location | SSOT |
| ----- | -------- | ---- |
| Schema, RLS, functions, triggers | `supabase/migrations/*.sql` | **This rule** |
| RLS policy performance (`(select auth.uid())`, etc.) | Migrations | **This rule** § RLS policy performance |
| Supabase client calls | `features/*/services/`, `shared/services/supabaseService.ts` | `.claude/rules/architecture.md` |
| Cached server state (reads, invalidation) | `features/*/hooks/` + query keys | `.claude/rules/architecture.md`, `documentation/DOC_TANSTACK_QUERY.md` |
| Auth session | `features/auth/hooks/` | Supabase `onAuthStateChange` — not TanStack |

**Do not** put TanStack Query patterns in migrations, or SQL migration patterns in feature hooks. After a schema change: ship the migration first, then update services/types and TanStack hooks if the app consumes the new shape.

---

## New table checklist

When adding a table the frontend will query:

- [ ] `CREATE TABLE` with explicit types, `NOT NULL` / defaults where appropriate, and foreign keys
- [ ] `ALTER TABLE … ENABLE ROW LEVEL SECURITY` in the same migration (or immediately after create)
- [ ] RLS policies for each operation the app needs (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) — see § RLS policy performance for `(select auth.uid())` syntax
- [ ] Indexes on columns used in filters, joins, and sort (e.g. `user_id`, FK columns, `created_at` for `.order()`)
- [ ] Regenerate TypeScript types after applying locally: `supabase gen types typescript --local > src/shared/types/database.types.ts` (then type `createClient<Database>()` when wired)
- [ ] Verify policies with a non-service-role client (anon + authenticated), not only in the SQL editor as `postgres`

---

## Critical Rules

### 1. Always Use Safe Patterns

**DO:**
- `CREATE OR REPLACE FUNCTION` - Safe to re-run
- `DROP IF EXISTS` - Safe if object doesn't exist
- `ADD COLUMN IF NOT EXISTS` - Safe if column already exists
- `CREATE INDEX IF NOT EXISTS` - Safe if index exists
- `ON CONFLICT DO NOTHING` - Safe for data migrations
- `ALTER TYPE ... ADD VALUE IF NOT EXISTS` - Safe for enum additions

**DON'T:**
- `CREATE FUNCTION` without `OR REPLACE` - Will fail if function exists
- `DROP` without `IF EXISTS` - Will fail if object doesn't exist
- `ADD COLUMN` without `IF NOT EXISTS` - Will fail if column exists
- `RAISE EXCEPTION` in validation blocks - Will fail migration unnecessarily

### 2. Validation Migrations Must Be Optional

**Problem:** Validation migrations that assume data exists will fail on fresh databases.

**Solution:** Make validations conditional:

```sql
-- ❌ BAD: Fails on fresh database
DO $$
BEGIN
  IF (SELECT COUNT(*) FROM example_table) = 0 THEN
    RAISE EXCEPTION 'example_table is empty';
  END IF;
END $$;

-- ✅ GOOD: Skips validation on fresh database
DO $$
DECLARE
  row_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO row_count FROM example_table;
  IF row_count = 0 THEN
    RAISE NOTICE 'example_table is empty - skipping validation (expected on fresh database)';
    RETURN;
  END IF;
  -- ... rest of validation
END $$;
```

### 3. Index Verification Should Be Informational

**Problem:** Index verification that raises exceptions will fail if previous migration failed.

**Solution:** Use `RAISE NOTICE` or `RAISE WARNING` instead of `RAISE EXCEPTION`:

```sql
-- ❌ BAD: Fails migration if index doesn't exist
IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_example') THEN
  RAISE EXCEPTION 'Index does not exist';
END IF;

-- ✅ GOOD: Logs warning but allows migration to proceed
IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_example') THEN
  RAISE NOTICE 'Index idx_example does not exist - skipping validation (expected on fresh database)';
ELSE
  RAISE NOTICE 'Index idx_example verified successfully';
END IF;
```

### 4. Data Migrations Must Handle Empty Tables

**Problem:** Data migrations that assume data exists will fail on fresh databases.

**Solution:** Use conditional checks or `ON CONFLICT`:

```sql
-- ✅ GOOD: Safe on empty table (backfill from nullable source column)
INSERT INTO example_child (parent_id, label)
SELECT id, legacy_label
FROM example_parent
WHERE legacy_label IS NOT NULL
ON CONFLICT (parent_id, label) DO NOTHING;

-- ✅ GOOD: Safe on empty table (conditional update)
UPDATE example_table
SET status = 'active'
WHERE status IS NULL
  AND archived_at IS NULL;
```

### 5. Conditional Migrations Must Be Documented

**Problem:** Migrations with warnings (like "DO NOT APPLY UNTIL MERGING TO MAIN") are confusing.

**Solution:** Add conditional checks and clear documentation:

```sql
-- ✅ GOOD: Conditional migration with check
-- ⚠️ NOTE: This migration removes deprecated columns
-- Only applies if columns exist (safe on fresh database)
-- On fresh database: columns never existed, so this is a no-op

DO $$
BEGIN
  -- Only drop if columns exist
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'example_table'
      AND column_name = 'deprecated_column'
  ) THEN
    ALTER TABLE example_table DROP COLUMN IF EXISTS deprecated_column;
    RAISE NOTICE 'Dropped deprecated_column';
  ELSE
    RAISE NOTICE 'deprecated_column does not exist - skipping (expected on fresh database)';
  END IF;
END $$;
```

---

## Migration Patterns

### Function Creation/Replacement

```sql
-- ✅ Always use CREATE OR REPLACE
CREATE OR REPLACE FUNCTION function_name(...)
RETURNS ...
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Function body
END;
$$;

-- Grant permissions explicitly
GRANT EXECUTE ON FUNCTION function_name(...) TO authenticated;
REVOKE EXECUTE ON FUNCTION function_name(...) FROM public, anon;
```

### Table Modifications

```sql
-- ✅ Add columns safely
ALTER TABLE table_name
  ADD COLUMN IF NOT EXISTS column_name TYPE DEFAULT value;

-- ✅ Drop columns safely
ALTER TABLE table_name
  DROP COLUMN IF EXISTS column_name;

-- ✅ Add constraints safely (check data first)
-- Note: Constraints may fail if existing data violates them
-- Consider using NOT VALID initially, then VALIDATE later
ALTER TABLE table_name
  ADD CONSTRAINT constraint_name CHECK (condition);
```

### Index Creation

Add indexes for columns the app filters or sorts on (`.eq()`, `.in()`, `.order()` from PostgREST). Foreign keys and `user_id` on RLS-scoped tables are common candidates.

```sql
-- ✅ Always use IF NOT EXISTS
CREATE INDEX IF NOT EXISTS idx_example_table_user_id ON example_table(user_id);

-- ✅ Partial indexes (smaller, faster for filtered queries)
CREATE INDEX IF NOT EXISTS idx_example_table_active
ON example_table(created_at DESC)
WHERE archived_at IS NULL;
```

### Policy Management

Enable RLS when creating user-facing tables. Policy **performance** patterns (subquery `auth.uid()`): § RLS policy performance below.

```sql
-- ✅ Enable RLS on new tables
ALTER TABLE example_table ENABLE ROW LEVEL SECURITY;

-- ✅ Drop policies safely before recreate
DROP POLICY IF EXISTS "Users can read own rows" ON example_table;

-- ✅ Create policies — use (select auth.uid()) per § RLS policy performance
CREATE POLICY "Users can read own rows" ON example_table
  FOR SELECT
  USING ((select auth.uid()) = user_id);
```

### Enum Modifications

```sql
-- ✅ Add enum values safely
ALTER TYPE enum_name ADD VALUE IF NOT EXISTS 'new_value';

-- ⚠️ Note: Cannot remove enum values in PostgreSQL
-- Workaround: Create new enum, migrate data, drop old enum
```

### Trigger Management

```sql
-- ✅ Drop triggers safely
DROP TRIGGER IF EXISTS trigger_name ON table_name;

-- ✅ Create triggers
CREATE TRIGGER trigger_name
  BEFORE/AFTER INSERT/UPDATE/DELETE ON table_name
  FOR EACH ROW
  EXECUTE FUNCTION function_name();
```

---

## Migration File Naming

**Format:** `YYYYMMDDHHMMSS_description.sql`

**Examples:**
- `20250120000000_create_example_table.sql`
- `20250120000001_add_example_table_rls.sql`
- `20251217000000_create_example_rpc.sql`

**Rules:**
- Use timestamp for ordering
- Use descriptive names
- Use snake_case
- Be specific about what the migration does

---

## Environments and migrations

Previews run against a separate **staging** Supabase project (`documentation/DOC_CLOUDFLARE_WORKERS.md` § Staging backend).

- Apply a PR's new migrations to **staging** while the PR is open; test on the preview URL.
- Apply them to **production** only after the PR merges, from the same `supabase/migrations/` files (never edit the schema in the dashboard, so staging and production cannot drift).
- Make migrations backwards-compatible (add before you remove): old production code keeps running between the migration and the frontend deploy, and the free plan has no point-in-time recovery.
- Staging holds fake or seed data only; never copy production rows into it.

## Testing Migrations

### Before Committing

1. **Test on fresh database:**
   ```bash
   # Reset database
   supabase db reset
   
   # Run migrations
   supabase migration up
   ```

2. **Test incremental update:**
   ```bash
   # Apply only new migrations
   supabase migration up
   ```

3. **Verify no errors:**
   - Check migration logs
   - Verify all objects created correctly
   - Test critical functions

### Common Issues to Check

- ✅ Migrations run successfully on fresh database
- ✅ Migrations run successfully on existing database
- ✅ No `RAISE EXCEPTION` in validation blocks (use `RAISE NOTICE` or `RAISE WARNING`)
- ✅ All DROP operations use `IF EXISTS`
- ✅ All CREATE operations use `IF NOT EXISTS` or `OR REPLACE`
- ✅ Data migrations handle empty tables
- ✅ Function dependencies exist before use
- ✅ New user-facing tables have RLS enabled and policies applied
- ✅ Indexes exist for common filter/sort columns
- ✅ TypeScript types regenerated after schema changes (when types are in use)

---

## Revert Migrations

**Problem:** Revert migrations assume previous state exists.

**Solution:** Document what is being reverted and why:

```sql
-- ✅ GOOD: Document revert migration
-- Reverts RLS policy change from 20250120000002_tighten_example_table_select.sql

DROP POLICY IF EXISTS "Users can read own rows" ON example_table;

CREATE POLICY "Users can read own rows" ON example_table
  FOR SELECT
  USING ((select auth.uid()) = user_id);
```

---

## Function Dependencies

**Problem:** Functions that depend on other functions may fail if dependencies don't exist.

**Solution:** Ensure dependencies are created in earlier migrations:

```sql
-- ✅ GOOD: Check dependency exists or create it
-- Function uses is_admin_user() which must exist
-- Created in: 20250119000001_fix_rls_recursion.sql

CREATE OR REPLACE FUNCTION my_function(...)
AS $$
BEGIN
  -- Uses is_admin_user() - dependency exists in earlier migration
  IF NOT is_admin_user(auth.uid()) THEN
    RAISE EXCEPTION 'Access denied';
  END IF;
END;
$$;
```

---

## Data Migrations

### Safe Patterns

```sql
-- ✅ Use ON CONFLICT for inserts
INSERT INTO table_name (column1, column2)
SELECT column1, column2
FROM source_table
ON CONFLICT (unique_column) DO NOTHING;

-- ✅ Use conditional WHERE clauses
UPDATE table_name
SET column = value
WHERE condition
  AND column IS NULL; -- Only update if not already set

-- ✅ Use EXISTS checks before operations
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM table_name WHERE condition) THEN
    -- Perform migration
  ELSE
    RAISE NOTICE 'No data to migrate - skipping';
  END IF;
END $$;
```

---

## Error Handling

### When to Use RAISE EXCEPTION

**Use `RAISE EXCEPTION` for:**
- Critical data integrity violations (e.g., NULL required fields)
- Invalid configuration that must be fixed
- Security violations

**Don't use `RAISE EXCEPTION` for:**
- Missing optional data (use `RAISE NOTICE` or `RAISE WARNING`)
- Validation checks on fresh databases (make them optional)
- Index existence checks (use `RAISE NOTICE`)

### Logging Levels

```sql
-- ✅ Informational (always safe)
RAISE NOTICE 'Migration completed successfully';

-- ✅ Warning (safe, but indicates potential issue)
RAISE WARNING 'No data found to migrate - this may be expected';

-- ⚠️ Exception (stops migration - use carefully)
RAISE EXCEPTION 'Critical error: %', error_message;
```

---

## Examples

### ✅ Good Migration

```sql
-- Create example_table with RLS — safe on fresh database; idempotent guards for re-runs

CREATE TABLE IF NOT EXISTS example_table (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  archived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE example_table ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_example_table_user_id ON example_table(user_id);
CREATE INDEX IF NOT EXISTS idx_example_table_created_at
ON example_table(created_at DESC)
WHERE archived_at IS NULL;

DROP POLICY IF EXISTS "Users can read own rows" ON example_table;
CREATE POLICY "Users can read own rows" ON example_table
  FOR SELECT
  USING ((select auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users can insert own rows" ON example_table;
CREATE POLICY "Users can insert own rows" ON example_table
  FOR INSERT
  WITH CHECK ((select auth.uid()) = user_id);

DO $$
BEGIN
  RAISE NOTICE 'example_table migration complete';
END $$;
```

### ❌ Bad Migration

```sql
-- ❌ BAD: Will fail if index doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_example') THEN
    RAISE EXCEPTION 'Index does not exist';
  END IF;
END $$;

-- ❌ BAD: Will fail on fresh database
DO $$
BEGIN
  IF (SELECT COUNT(*) FROM example_table) = 0 THEN
    RAISE EXCEPTION 'example_table is empty';
  END IF;
END $$;

-- ❌ BAD: Will fail if column exists
ALTER TABLE users ADD COLUMN new_column TEXT;
```

---

## Summary Checklist

Before committing a migration, verify:

- [ ] Uses `IF EXISTS` / `IF NOT EXISTS` / `OR REPLACE` where appropriate
- [ ] Validation migrations are optional (skip on fresh database)
- [ ] Data migrations handle empty tables
- [ ] No `RAISE EXCEPTION` in validation blocks (use `RAISE NOTICE` or `RAISE WARNING`)
- [ ] Function dependencies exist in earlier migrations
- [ ] User-facing tables have RLS enabled and policies for required operations
- [ ] Indexes added for filter/sort columns the app will query
- [ ] TypeScript types regenerated if the app uses generated `Database` types
- [ ] Tested on fresh database (`supabase db reset`)
- [ ] Tested on existing database (incremental update)
- [ ] Clear comments explaining purpose and dependencies
- [ ] Conditional migrations have proper checks and documentation
- [ ] App layer updated separately (services/hooks) — see Scope and layer boundaries

---

## References

- [Supabase Migration Guide](https://supabase.com/docs/guides/cli/local-development#database-migrations)
- [PostgreSQL CREATE OR REPLACE](https://www.postgresql.org/docs/current/sql-createfunction.html)
- [PostgreSQL IF EXISTS](https://www.postgresql.org/docs/current/sql-droptable.html)

---

## RLS policy performance

**SSOT** for Supabase/Postgres RLS policy performance.

### Critical Rules

**1. Always Use Subquery Syntax for `auth.uid()` and `auth.jwt()`**

**❌ BAD:** `auth.uid() = user_id` (re-evaluated per row)  
**✅ GOOD:** `(select auth.uid()) = user_id` (cached, evaluated once)

**Pattern:** Always wrap `auth.uid()` and `auth.jwt()` in `(select ...)` subqueries.

**2. Never Create Multiple Permissive Policies for Same Role/Action**

**❌ BAD:** Two separate SELECT policies  
**✅ GOOD:** One SELECT policy with OR logic

**Example:**
```sql
-- ✅ GOOD: Combined policy
CREATE POLICY "Users can read data" ON table_name
  FOR SELECT USING (
    (select auth.uid()) = user_id OR
    is_admin_user((select auth.uid()))
  );
```

**3. Never Use `FOR ALL` When You Have Specific Operation Policies**

**❌ BAD:** `FOR ALL` + `FOR SELECT` (overlaps, causes performance issues)  
**✅ GOOD:** Split `FOR ALL` into separate INSERT/UPDATE/DELETE policies

**Example:**
```sql
-- ✅ GOOD: Separate policies
CREATE POLICY "Users can read" ON table_name FOR SELECT USING (...);
CREATE POLICY "Admins can insert" ON table_name FOR INSERT WITH CHECK (...);
CREATE POLICY "Admins can update" ON table_name FOR UPDATE USING (...);
CREATE POLICY "Admins can delete" ON table_name FOR DELETE USING (...);
```

### RLS Policy Checklist

Before creating/modifying RLS policies:
- [ ] Uses `(select auth.uid())` not `auth.uid()`
- [ ] Uses `(select auth.jwt())` not `auth.jwt()` (if applicable)
- [ ] No multiple permissive policies for same role/action
- [ ] No `FOR ALL` when `FOR SELECT` exists (split into separate policies)
- [ ] Function calls use cached auth: `is_admin_user((select auth.uid()))`

### Quick Verification

After creating policies, check for issues:
```sql
-- Check for multiple policies
SELECT tablename, cmd, COUNT(*) 
FROM pg_policies 
WHERE schemaname = 'public' 
GROUP BY tablename, cmd 
HAVING COUNT(*) > 1;

-- Check for non-optimized auth.uid()
SELECT tablename, policyname 
FROM pg_policies 
WHERE (qual LIKE '%auth.uid()%' AND qual NOT LIKE '%SELECT auth.uid()%')
   OR (with_check LIKE '%auth.uid()%' AND with_check NOT LIKE '%SELECT auth.uid()%');
```

### Performance Impact

- **Before:** `auth.uid()` called 1000 times for 1000 rows = slow
- **After:** `(select auth.uid())` called once per query = fast
- **Multiple policies:** PostgreSQL evaluates ALL policies = slow
- **Single combined policy:** One evaluation = fast

## Related Rules

**When modifying this rule, check these rules for consistency:**

- `.claude/rules/security.md` - Database verification (MCP-first) and authorization principles
- `.claude/rules/workflow.md` - Development processes and testing workflows
- `.claude/rules/architecture.md` - Service/hook layers, TanStack Query patterns (not SQL)
- `documentation/DOC_TANSTACK_QUERY.md` - Query keys, invalidation, client cache (not SQL)
- `.claude/rules/api-integration.md` - Researching a new/unfamiliar backend or API before writing migrations against it

**Rules that reference this rule:**
- `.claude/rules/workflow.md` - May reference migration testing as part of development workflow

