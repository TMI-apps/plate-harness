import type { ReactNode } from "react";
import { Box } from "@/components/common/Box";
import { Paper } from "@/components/common/Paper";
import { Typography } from "@/components/common/Typography";
import { codeNameText, contentHeadingText, dividerColor } from "@/shared/theme/uiTokens";
import type {
  HarnessGuardrailGroup,
  HarnessHelper,
  HarnessOutcome,
  HarnessStage,
} from "../types/harnessOverview.types";
import { HarnessLoopStage } from "./HarnessLoopStage";

const OUTCOME_COLORS: Record<HarnessOutcome["title"], string> = {
  Pass: "success.main",
  Change: "warning.main",
  Drop: "error.main",
};

const LEGEND = [
  { label: "Loop stage (a skill)", borderColor: dividerColor, borderStyle: "solid" },
  { label: "Where you step in", borderColor: "primary.main", borderStyle: "solid" },
  {
    label: "Helper skill or automatic check, used when needed",
    borderColor: "info.main",
    borderStyle: "dashed",
  },
];

const plainListSx = { listStyle: "none", m: 0, p: 0 };

/** Title, lead-in and the legend for the three kinds of box. */
const HarnessOverviewHeader = () => (
  <Box component="header">
    <Typography variant="h1" sx={{ ...contentHeadingText.page, mb: 1 }}>
      How work moves through the harness
    </Typography>
    <Typography color="text.secondary" sx={{ maxWidth: "62ch", mb: 1.5 }}>
      Every change, big or small, goes around the same loop. You decide what to build and whether
      the result is right. The agent does the steps in between.
    </Typography>
    <Box
      component="ul"
      aria-label="Legend"
      sx={{ ...plainListSx, display: "flex", flexWrap: "wrap", columnGap: 2, rowGap: 0.5 }}
    >
      {LEGEND.map(({ label, ...swatch }) => (
        <Box component="li" key={label} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box sx={{ p: 0.5, border: 2, ...swatch }} />
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
        </Box>
      ))}
    </Box>
  </Box>
);

interface OverviewSectionProps {
  title: string;
  intro: string;
  children: ReactNode;
}

const OverviewSection = ({ title, intro, children }: OverviewSectionProps) => (
  <Box component="section" aria-label={title}>
    <Typography variant="h2" sx={contentHeadingText.section}>
      {title}
    </Typography>
    <Typography color="text.secondary" sx={{ maxWidth: "64ch", mb: 1.5 }}>
      {intro}
    </Typography>
    {children}
  </Box>
);

const cardGridSx = (columns: number) => ({
  display: "grid",
  gap: 1.5,
  gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: `repeat(${columns}, minmax(0, 1fr))` },
});

interface HarnessOverviewViewProps {
  stages: HarnessStage[];
  outcomes: HarnessOutcome[];
  guardrails: HarnessGuardrailGroup[];
  upkeepSkills: HarnessHelper[];
}

/** The designed, plain-language overview of the agent harness: loop, helpers, guardrails, upkeep. */
export const HarnessOverviewView = ({
  stages,
  outcomes,
  guardrails,
  upkeepSkills,
}: HarnessOverviewViewProps) => (
  <Box
    sx={{
      display: "flex",
      flexDirection: "column",
      gap: 4,
      width: "100%",
      maxWidth: 880,
      mx: "auto",
      py: { xs: 2, sm: 3 },
      textAlign: "left",
    }}
  >
    <HarnessOverviewHeader />

    <Box component="section" aria-label="The loop">
      <Box component="ol" sx={plainListSx}>
        {stages.map((stage) => (
          <HarnessLoopStage key={stage.skill} stage={stage} />
        ))}
      </Box>
      <Box sx={{ ...cardGridSx(3), mt: 1.5 }}>
        {outcomes.map((outcome) => (
          <Paper
            key={outcome.title}
            variant="outlined"
            sx={{ p: 2, borderColor: OUTCOME_COLORS[outcome.title] }}
          >
            <Typography
              component="h2"
              sx={{ ...contentHeadingText.card, color: OUTCOME_COLORS[outcome.title] }}
            >
              {outcome.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {outcome.summary}
            </Typography>
          </Paper>
        ))}
      </Box>
    </Box>

    <OverviewSection
      title="Guardrails that apply to every stage"
      intro="Always-on rule files guide the agent, and automated checks run before every commit and again in CI."
    >
      <Box sx={cardGridSx(2)}>
        {guardrails.map((group) => (
          <Paper key={group.title} variant="outlined" sx={{ p: 2 }}>
            <Typography component="h3" sx={contentHeadingText.card}>
              {group.title}
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
              {group.items.map((item) => (
                <Typography component="li" variant="body2" key={item}>
                  {item}
                </Typography>
              ))}
            </Box>
          </Paper>
        ))}
      </Box>
    </OverviewSection>

    <OverviewSection
      title="Harness upkeep"
      intro="Separate from the loop. Used when the harness itself needs changing."
    >
      <Box component="ul" sx={{ ...plainListSx, ...cardGridSx(2), gap: 1 }}>
        {upkeepSkills.map((helper) => (
          <Paper component="li" key={helper.name} variant="outlined" sx={{ px: 1.5, py: 0.75 }}>
            <Typography
              component="span"
              color="text.secondary"
              sx={{ ...codeNameText, display: "block" }}
            >
              {helper.name}
            </Typography>
            <Typography variant="body2">{helper.summary}</Typography>
          </Paper>
        ))}
      </Box>
    </OverviewSection>
  </Box>
);
