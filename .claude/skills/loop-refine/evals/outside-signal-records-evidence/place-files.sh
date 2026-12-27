#!/usr/bin/env bash
# Fixture for this case: sources the shared scaffold (meta-write-skill/scripts/eval-scaffold.sh,
# copied into the eval plugin by run-evals.sh), then sets up the situation the prompt assumes.
source "$(dirname "$0")/../../lib/eval-scaffold.sh"
top_task "Tester note: hard to find a task in a long list" "From a tester: \"With a long backlog I scroll the whole list to find one task by name.\""
commit_all "chore(tasks): queue tester note"
