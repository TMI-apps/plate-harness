import { useRef } from "react";
import type { SelectChangeEvent } from "@mui/material/Select";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { AppTask } from "@/features/tasks/types/appTask.types";
import { useTaskRowEditing, type TaskRowEditing } from "@/features/tasks/hooks/useTaskRowEditing";
import {
  TASK_STATUS_COLOR,
  TASK_STATUS_LABEL,
  TASK_STATUS_OPTIONS,
  TASK_STATUS_SELECT_MIN_WIDTH,
} from "./taskStatusUi";

import Box from "@mui/material/Box";
import Collapse from "@mui/material/Collapse";
import IconButton from "@mui/material/IconButton";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Delete from "@mui/icons-material/Delete";
import DragIndicator from "@mui/icons-material/DragIndicator";
import { taskTitleText } from "@/shared/theme/uiTokens";

type TaskTextPatch = Partial<Pick<AppTask, "title" | "description">>;

interface ActiveTaskRowProps {
  task: AppTask;
  index: number;
  onTextChange: (patch: TaskTextPatch) => void;
  onFlush: (patch: TaskTextPatch) => void;
  onStatusChange: (status: AppTask["status"]) => void;
  onDelete: () => void;
}

/** Grid: drag handle | status | title (wraps below on xs) | delete. */
const rowSx = (isDragging: boolean) => ({
  display: "grid",
  gridTemplateColumns: {
    xs: `28px ${TASK_STATUS_SELECT_MIN_WIDTH} auto`,
    sm: `32px ${TASK_STATUS_SELECT_MIN_WIDTH} minmax(0, 1fr) 40px`,
  },
  gridTemplateRows: { xs: "auto auto", sm: "auto" },
  alignItems: "start",
  gap: { xs: 1, sm: 1.5 },
  p: { xs: 1.25, sm: 1.5 },
  borderRadius: 2,
  opacity: isDragging ? 0.75 : 1,
  boxShadow: isDragging ? 4 : 0,
  transition: "box-shadow 0.15s ease, opacity 0.15s ease",
  "&:hover": {
    boxShadow: isDragging ? 4 : 1,
    "& .task-delete": { opacity: 1 },
  },
});

interface TaskStatusSelectProps {
  status: AppTask["status"];
  onStatusChange: (status: AppTask["status"]) => void;
}

const TaskStatusSelect = ({ status, onStatusChange }: TaskStatusSelectProps) => (
  <Select
    size="small"
    value={status}
    onChange={(event: SelectChangeEvent) => onStatusChange(event.target.value as AppTask["status"])}
    variant="outlined"
    sx={{
      width: TASK_STATUS_SELECT_MIN_WIDTH,
      minWidth: TASK_STATUS_SELECT_MIN_WIDTH,
      maxWidth: TASK_STATUS_SELECT_MIN_WIDTH,
      flexShrink: 0,
      gridColumn: { xs: 2, sm: 2 },
      gridRow: { xs: 1, sm: 1 },
      color: TASK_STATUS_COLOR[status],
      "& .MuiOutlinedInput-root": { width: TASK_STATUS_SELECT_MIN_WIDTH },
      "& .MuiSelect-select": {
        py: 0.75,
        overflow: "visible",
        textOverflow: "clip",
      },
      "& .MuiSelect-icon": { display: "none" },
    }}
  >
    {TASK_STATUS_OPTIONS.map((option) => (
      <MenuItem key={option} value={option} sx={{ color: TASK_STATUS_COLOR[option] }}>
        {TASK_STATUS_LABEL[option]}
      </MenuItem>
    ))}
  </Select>
);

interface TaskRowTextProps {
  title: string;
  editing: TaskRowEditing;
  onTextChange: (patch: TaskTextPatch) => void;
}

/** Title (click: expand, double-click: edit) and the expandable description. */
const TaskRowText = ({ title, editing, onTextChange }: TaskRowTextProps) => (
  <Box sx={{ minWidth: 0, gridColumn: { xs: "1 / -1", sm: 3 }, gridRow: { xs: 2, sm: 1 } }}>
    {editing.editingTitle ? (
      <TextField
        size="small"
        fullWidth
        autoFocus
        value={editing.titleDraft}
        onChange={(e) => {
          editing.setTitleDraft(e.target.value);
          onTextChange({ title: e.target.value });
        }}
        onFocus={() => editing.focusField("title")}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            editing.commitRow();
          }
        }}
      />
    ) : (
      <Typography
        variant="body1"
        onClick={editing.toggleExpanded}
        onDoubleClick={editing.startEditingTitle}
        sx={{ cursor: "pointer", ...taskTitleText, wordBreak: "break-word" }}
      >
        {title}
      </Typography>
    )}

    <Collapse in={editing.expanded && !editing.editingTitle}>
      <TextField
        size="small"
        fullWidth
        multiline
        minRows={2}
        sx={{ mt: 1 }}
        placeholder="Description"
        value={editing.descriptionDraft}
        onChange={(e) => {
          editing.setDescriptionDraft(e.target.value);
          onTextChange({ description: e.target.value });
        }}
        onFocus={() => editing.focusField("description")}
      />
    </Collapse>
  </Box>
);

interface DeleteTaskButtonProps {
  title: string;
  onDelete: () => void;
}

const DeleteTaskButton = ({ title, onDelete }: DeleteTaskButtonProps) => (
  <IconButton
    className="task-delete"
    size="small"
    aria-label="Delete task"
    color="error"
    onMouseDown={(event) => event.preventDefault()}
    onClick={() => {
      if (window.confirm(`Delete "${title}" from the active backlog?`)) {
        onDelete();
      }
    }}
    sx={{
      gridColumn: { xs: 3, sm: 4 },
      gridRow: 1,
      justifySelf: "center",
      opacity: { xs: 1, sm: 0 },
      transition: "opacity 0.15s ease",
    }}
  >
    <Delete fontSize="small" />
  </IconButton>
);

export const ActiveTaskRow = ({
  task,
  index,
  onTextChange,
  onFlush,
  onStatusChange,
  onDelete,
}: ActiveTaskRowProps) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const editing = useTaskRowEditing(task, onFlush);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `active-${index}`,
  });

  const handleRowBlur = (event: React.FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && rowRef.current?.contains(next)) {
      return;
    }
    editing.commitRow();
  };

  return (
    <Paper
      ref={(node: HTMLDivElement | null) => {
        setNodeRef(node);
        rowRef.current = node;
      }}
      variant="outlined"
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onBlur={handleRowBlur}
      sx={rowSx(isDragging)}
    >
      <IconButton
        size="small"
        aria-label="Drag to reorder"
        sx={{
          cursor: "grab",
          mt: 0.25,
          color: "text.disabled",
          gridColumn: { xs: 1, sm: 1 },
          gridRow: { xs: 1, sm: 1 },
        }}
        {...attributes}
        {...listeners}
      >
        <DragIndicator fontSize="small" />
      </IconButton>

      <TaskStatusSelect status={task.status} onStatusChange={onStatusChange} />
      <TaskRowText title={task.title} editing={editing} onTextChange={onTextChange} />
      <DeleteTaskButton title={task.title} onDelete={onDelete} />
    </Paper>
  );
};
