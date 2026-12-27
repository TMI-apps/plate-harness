import type { Theme } from "@mui/material/styles";

/**
 * Component-level style tokens the MUI theme (./defaultTheme.ts) has no slot for.
 * Components reference these in `sx` instead of literals (lint: "Avoid hardcoded styling").
 */

/** Palette lookups for `sx` keys whose string shorthand ("divider", "action.hover") the lint rule can't tell from a literal. */
export const dividerColor = (theme: Theme) => theme.palette.divider;
export const hoverSurfaceColor = (theme: Theme) => theme.palette.action.hover;

/** Avatar diameters in the profile menu. */
export const avatarSize = {
  menu: (theme: Theme) => theme.spacing(5),
  trigger: (theme: Theme) => theme.spacing(4),
};

/** Task row titles (active and archive lists). */
export const taskTitleText = { fontWeight: 500, lineHeight: 1.4 };

/** Page heading on the dev task backlog. */
export const pageTitleText = { fontWeight: 700, letterSpacing: "-0.02em" };

/** Compact status chip (autosave indicator). */
export const compactChip = { height: 28, iconFontSize: 16 };

/** Large decorative icon in empty states. */
export const emptyStateIconSize = 40;

/** Body text inside a compact info alert. */
export const compactAlertFontSize = { xs: "0.8rem", sm: "0.875rem" };

/** Code-like names (skills, file names) shown inline. Wraps anywhere so long names never overflow. */
export const codeNameText = {
  fontFamily: "monospace",
  fontSize: "0.75rem",
  overflowWrap: "anywhere",
} as const;

/** Section and card headings on content pages, smaller than the theme's display headings. */
export const contentHeadingText = {
  page: { fontSize: { xs: "1.75rem", sm: "2.125rem" }, lineHeight: 1.2 },
  section: { fontSize: "1.25rem", lineHeight: 1.3 },
  card: { fontSize: "1rem", fontWeight: 600, lineHeight: 1.4 },
} as const;

/** Height of a decorative image strip on top of a card. */
export const cardBannerHeight = 96;
