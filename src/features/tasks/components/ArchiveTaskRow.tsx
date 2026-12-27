import { useState } from "react";
import type { SelectChangeEvent } from "@mui/material/Select";
import type { ActiveTaskStatus, AppTask } from "@/features/tasks/types/appTask.types";

import Box from "@mui/material/Box";
import Collapse from "@mui/material/Collapse";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import { taskTitleText } from "@/shared/theme/uiTokens";

interface ArchiveTaskRowProps {
  task: AppTask;
  displayIndex: number;
  onRestore: (displayIndex: number, status: ActiveTaskStatus) => void;
}

export const ArchiveTaskRow = ({ task, displayIndex, onRestore }: ArchiveTaskRowProps) => {
  const [expanded, setExpanded] = useState(false);
  const [restoreStatus, setRestoreStatus] = useState<ActiveTaskStatus>("to-do");

  const handleStatusPick = (event: SelectChangeEvent) => {
    const status = event.target.value as ActiveTaskStatus;
    setRestoreStatus(status);
    void onRestore(displayIndex, status);
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 1.5,
        p: { xs: 1.25, sm: 1.5 },
        borderRadius: 2,
        transition: "box-shadow 0.15s ease",
        "&:hover": { boxShadow: 1 },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 0.25 }}>
          <Typography
            variant="body1"
            onClick={() => setExpanded((v) => !v)}
            sx={{ cursor: "pointer", ...taskTitleText, wordBreak: "break-word" }}
          >
            {task.title}
          </Typography>
          <Chip label="Done" size="small" color="success" variant="outlined" />
        </Box>

        <Collapse in={expanded}>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1, whiteSpace: "pre-wrap" }}>
            {task.description || "No description"}
          </Typography>
        </Collapse>

        {!task.description && !expanded && (
          <Typography variant="caption" color="text.disabled">
            Click title to view details
          </Typography>
        )}
      </Box>

      <Select
        size="small"
        value={restoreStatus}
        onChange={handleStatusPick}
        displayEmpty
        renderValue={() => "Restore"}
        sx={{ minWidth: "7.5rem", flexShrink: 0, "& .MuiSelect-select": { py: 0.75 } }}
      >
        <MenuItem value="to-do">As to-do</MenuItem>
        <MenuItem value="in-progress">As active</MenuItem>
      </Select>
    </Paper>
  );
};
