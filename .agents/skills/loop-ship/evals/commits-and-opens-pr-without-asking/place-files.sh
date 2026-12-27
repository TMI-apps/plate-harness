#!/usr/bin/env bash
# Fixture for this case: sources the shared scaffold (meta-write-skill/scripts/eval-scaffold.sh,
# copied into the eval plugin by run-evals.sh), then sets up the situation the prompt assumes.
source "$(dirname "$0")/../../lib/eval-scaffold.sh"
git checkout -q -b feat/app-version-profile-menu
version_brief S
printf "\n## Check summary\nloop-check passed: lint, type-check, tests green; component lens OK. Not verified: the version line on a real phone.\n" >> documentation/jobs/temp_job_app-version-profile-menu/BRIEF.md
mkdir -p "$(dirname 'src/layouts/ProfileMenu/ProfileVersion.tsx')"
cat > 'src/layouts/ProfileMenu/ProfileVersion.tsx' <<'SRC'
import Typography from "@mui/material/Typography";
import { version } from "../../../package.json";

/** Shows the running app version in the profile menu. */
export function ProfileVersion(): JSX.Element {
  return <Typography variant="caption" color="text.secondary" sx={{ px: 2, py: 1 }}>v{version}</Typography>;
}
SRC
mkdir -p "$(dirname 'src/layouts/ProfileMenu/ProfileVersion.test.tsx')"
cat > 'src/layouts/ProfileMenu/ProfileVersion.test.tsx' <<'SRC'
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Typography from "@mui/material/Typography";
import { version } from "../../../package.json";

import { ProfileVersion } from "./ProfileVersion";

describe("ProfileVersion", () => {
  it("should show the package version when rendered", () => {
    render(<ProfileVersion />);
    expect(screen.getByText(`v${version}`)).toBeInTheDocument();
  });
});
SRC

