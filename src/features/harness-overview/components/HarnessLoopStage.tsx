import { Box } from "@/components/common/Box";
import { Chip } from "@/components/common/Chip";
import { Paper } from "@/components/common/Paper";
import { Typography } from "@/components/common/Typography";
import { codeNameText, contentHeadingText, dividerColor } from "@/shared/theme/uiTokens";
import type { HarnessHelper, HarnessStage } from "../types/harnessOverview.types";

const StageCard = ({ stage }: { stage: HarnessStage }) => (
  <Paper
    variant="outlined"
    sx={{ p: 2, ...(stage.ownerStep && { borderColor: "primary.main", borderWidth: 2 }) }}
  >
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1,
        mb: 0.5,
      }}
    >
      <Typography component="span" color="text.secondary" sx={codeNameText}>
        {stage.skill}
      </Typography>
      {stage.ownerStep && <Chip color="primary" label="Your turn" />}
    </Box>
    <Typography component="h2" sx={contentHeadingText.card}>
      {stage.title}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      {stage.summary}
    </Typography>
  </Paper>
);

const StageHelper = ({ helper }: { helper: HarnessHelper }) => (
  <Paper
    component="li"
    variant="outlined"
    sx={{ px: 1.5, py: 0.75, borderStyle: "dashed", borderColor: "info.main" }}
  >
    <Typography component="span" sx={{ ...codeNameText, color: "info.main", display: "block" }}>
      {helper.name}
    </Typography>
    <Typography variant="body2">{helper.summary}</Typography>
  </Paper>
);

interface HarnessLoopStageProps {
  stage: HarnessStage;
}

/** One loop stage with its helper skills beside it (below it on phones) and the line to the next. */
export const HarnessLoopStage = ({ stage }: HarnessLoopStageProps) => (
  <Box component="li">
    <Box
      sx={{
        display: "grid",
        gap: 1.5,
        gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "minmax(0, 1.15fr) minmax(0, 1fr)" },
      }}
    >
      <StageCard stage={stage} />
      {stage.helpers.length > 0 && (
        <Box
          component="ul"
          aria-label={`Helpers for ${stage.skill}`}
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 1,
            listStyle: "none",
            m: 0,
            p: 0,
          }}
        >
          {stage.helpers.map((helper) => (
            <StageHelper key={helper.name} helper={helper} />
          ))}
        </Box>
      )}
    </Box>
    {stage.handoff && (
      <Box aria-hidden sx={{ ml: 3, pl: 1, py: 0.5, borderLeft: 2, borderColor: dividerColor }}>
        <Typography variant="body2" color="text.secondary">
          {stage.handoff}
        </Typography>
      </Box>
    )}
  </Box>
);
