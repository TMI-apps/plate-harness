import { useEffect, useState } from "react";
import type { AppTask } from "@/features/tasks/types/appTask.types";

type FocusedField = "title" | "description" | null;
type TaskTextPatch = Partial<Pick<AppTask, "title" | "description">>;

/** Edit state of one backlog row: what the row returns to the parent and the row's text inputs. */
export interface TaskRowEditing {
  expanded: boolean;
  toggleExpanded: () => void;
  editingTitle: boolean;
  startEditingTitle: () => void;
  titleDraft: string;
  setTitleDraft: (value: string) => void;
  descriptionDraft: string;
  setDescriptionDraft: (value: string) => void;
  focusField: (field: Exclude<FocusedField, null>) => void;
  /** Closes the editors and flushes both drafts (text-save flush rule). */
  commitRow: () => void;
}

/**
 * Drafts follow the saved task text except for the field being typed in, so an autosave
 * round-trip never overwrites what the owner is typing.
 */
export const useTaskRowEditing = (
  task: AppTask,
  onFlush: (patch: TaskTextPatch) => void
): TaskRowEditing => {
  const [expanded, setExpanded] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [focusedField, setFocusedField] = useState<FocusedField>(null);
  const [titleDraft, setTitleDraft] = useState(task.title);
  const [descriptionDraft, setDescriptionDraft] = useState(task.description);

  useEffect(() => {
    if (focusedField !== "title") {
      setTitleDraft(task.title);
    }
  }, [task.title, focusedField]);

  useEffect(() => {
    if (focusedField !== "description") {
      setDescriptionDraft(task.description);
    }
  }, [task.description, focusedField]);

  return {
    expanded,
    toggleExpanded: () => setExpanded((value) => !value),
    editingTitle,
    startEditingTitle: () => {
      setTitleDraft(task.title);
      setEditingTitle(true);
    },
    titleDraft,
    setTitleDraft,
    descriptionDraft,
    setDescriptionDraft,
    focusField: (field) => {
      setFocusedField(field);
      if (field === "description") setExpanded(true);
    },
    commitRow: () => {
      setExpanded(false);
      setEditingTitle(false);
      setFocusedField(null);
      void onFlush({ title: titleDraft, description: descriptionDraft });
    },
  };
};
