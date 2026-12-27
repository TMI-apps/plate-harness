import { Card, CardContent, CardMedia } from "@/components/common/Card";
import { LinkButton } from "@/components/common/LinkButton";
import { Typography } from "@/components/common/Typography";
import { formContentMaxWidth } from "@/shared/theme/appViewLayout";
import { cardBannerHeight, contentHeadingText } from "@/shared/theme/uiTokens";

const HARNESS_OVERVIEW_PAGE_PATH = "/harness";
const HARNESS_OVERVIEW_PREVIEW_PATH = "/harness-overview.png";

/**
 * Welcome card on the home page that points first-time visitors at the harness overview route.
 * Shown to every visitor until a fork deletes this feature (see the feature README).
 */
export const HarnessOverviewCard = () => (
  <Card
    variant="outlined"
    sx={{ width: "100%", maxWidth: formContentMaxWidth, flexShrink: 0, mb: 1.5, textAlign: "left" }}
  >
    <CardMedia
      component="img"
      src={HARNESS_OVERVIEW_PREVIEW_PATH}
      alt="Flowchart of how work moves through the harness, from request to preview to your verdict"
      loading="lazy"
      sx={{ height: cardBannerHeight, objectFit: "cover", objectPosition: "top" }}
    />
    <CardContent>
      <Typography component="h2" sx={contentHeadingText.card}>
        New here?
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        See how requests move from idea to a preview you can test, and where you step in.
      </Typography>
      <LinkButton to={HARNESS_OVERVIEW_PAGE_PATH} variant="outlined" fullWidth>
        See how the harness works
      </LinkButton>
    </CardContent>
  </Card>
);
