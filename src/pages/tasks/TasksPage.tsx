import { Link as RouterLink } from "react-router-dom";
import { TasksBacklogPanel } from "@/features/tasks/components/TasksBacklogPanel";

import Container from "@mui/material/Container";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import ArrowBack from "@mui/icons-material/ArrowBack";
import { dividerColor, pageTitleText } from "@/shared/theme/uiTokens";

export const TasksPage = () => {
  const isDev = import.meta.env.DEV;

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
      }}
    >
      <Container
        maxWidth="lg"
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
          py: { xs: 2, sm: 3 },
          px: { xs: 2, sm: 3 },
        }}
      >
        <Box sx={{ mb: 2.5, flexShrink: 0 }}>
          <Button component={RouterLink} to="/" startIcon={<ArrowBack />}>
            Back to app
          </Button>
          <Typography variant="h4" component="h1" sx={{ ...pageTitleText, mt: 2 }}>
            Dev task backlog
          </Typography>
        </Box>

        {!isDev ? (
          <Alert severity="info">
            Dev-only — task management is not available in production builds. The backlog files live
            in the repo at <code>src/config/app-tasks.json</code> and{" "}
            <code>src/config/app-tasks-archive.json</code> for local development and coding agents.
          </Alert>
        ) : (
          <Paper
            elevation={0}
            sx={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              minHeight: { xs: "60dvh", sm: 0 },
              border: 1,
              borderColor: dividerColor,
              borderRadius: 2,
              overflow: "hidden",
              bgcolor: "background.paper",
            }}
          >
            <TasksBacklogPanel />
          </Paper>
        )}
      </Container>
    </Box>
  );
};
