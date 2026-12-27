#!/usr/bin/env bash
# Fixture for this case: sources the shared scaffold (meta-write-skill/scripts/eval-scaffold.sh,
# copied into the eval plugin by run-evals.sh), then sets up the situation the prompt assumes.
# An XS lap has no BRIEF.md: its brief is the `brief` row in DECISIONS.md (loop-refine § XS lane).
source "$(dirname "$0")/../../lib/eval-scaffold.sh"
git checkout -q -b feat/app-version-profile-menu
mkdir -p documentation/jobs/temp_job_app-version-profile-menu
cat > documentation/jobs/temp_job_app-version-profile-menu/DECISIONS.md <<'MD'
# Decisions — app-version-profile-menu

## Closed

| id | topic | status | choice | source | notes |
|----|-------|--------|--------|--------|-------|
| D1 | brief | closed | Building: version line in the profile menu. Not: changelog link. Size: XS. | loop-refine | Success check: the profile menu shows "v<package.json version>" · Owner test: app — open the profile menu · Edge: layouts (`src/layouts/ProfileMenu/`) — ride |
MD
commit_all "docs(layouts): brief for app-version-profile-menu"
