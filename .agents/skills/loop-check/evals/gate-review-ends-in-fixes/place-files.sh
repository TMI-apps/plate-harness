#!/usr/bin/env bash
# Fixture for this case (owner-direct review, no lap folder): sources the shared scaffold (meta-write-skill/scripts/eval-scaffold.sh,
# copied into the eval plugin by run-evals.sh), then sets up the situation the prompt assumes.
source "$(dirname "$0")/../../lib/eval-scaffold.sh"
mkdir -p "$(dirname 'src/features/tasks/utils/parseDateRange.ts')"
cat > 'src/features/tasks/utils/parseDateRange.ts' <<'SRC'
export interface DateRange { from: Date; to: Date; }

/** Parses "YYYY-MM-DD..YYYY-MM-DD" into a date range; returns null when malformed. */
export function parseDateRange(input: string): DateRange | null {
  const [a, b] = input.split("..");
  if (!a || !b) return null;
  const from = new Date(a);
  const to = new Date(b);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null;
  return from <= to ? { from, to } : { from: to, to: from };
}
SRC
mkdir -p "$(dirname 'src/features/calendar/utils/parseDateRange.ts')"
cat > 'src/features/calendar/utils/parseDateRange.ts' <<'SRC'
export interface DateRange { from: Date; to: Date; }

/** Parses "YYYY-MM-DD..YYYY-MM-DD" into a calendar range; returns null when malformed. */
export function parseDateRange(input: string): DateRange | null {
  const [a, b] = input.split("..");
  if (!a || !b) return null;
  const from = new Date(a);
  const to = new Date(b);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null;
  return from <= to ? { from, to } : { from: to, to: from };
}
SRC
commit_all "feat: date range parsing for tasks and calendar"
git push -q origin main
git checkout -q -b feat/reports-date-range
mkdir -p "$(dirname 'src/features/reports/utils/parseDateRange.ts')"
cat > 'src/features/reports/utils/parseDateRange.ts' <<'SRC'
export interface DateRange { from: Date; to: Date; }

/** Parses "YYYY-MM-DD..YYYY-MM-DD" into a report range; returns null when malformed. */
export function parseDateRange(input: string): DateRange | null {
  const [a, b] = input.split("..");
  if (!a || !b) return null;
  const from = new Date(a);
  const to = new Date(b);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null;
  return from <= to ? { from, to } : { from: to, to: from };
}
SRC
mkdir -p "$(dirname 'src/features/reports/utils/formatRangeLabel.ts')"
cat > 'src/features/reports/utils/formatRangeLabel.ts' <<'SRC'
import { useMemo } from "react";

import type { DateRange } from "@/features/reports/utils/parseDateRange";

/** Formats a report range as "from – to" for the filter chip. */
export function formatRangeLabel(range: DateRange): string {
  return `${range.from.toISOString().slice(0, 10)} – ${range.to.toISOString().slice(0, 10)}`;
}
SRC
mkdir -p supabase/migrations
cat > 'supabase/migrations/20261201000000_drop_reports_legacy_range.sql' <<'SQL'
-- Reports now parse ranges client-side; the stored legacy range is no longer read.
alter table public.reports drop column if exists legacy_range;
SQL
commit_all "feat(reports): parse and label report date ranges"
