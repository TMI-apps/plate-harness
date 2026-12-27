import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SaveFeedback, TextAutosaveStatus } from "@/features/tasks/types/appTask.types";

const FEEDBACK_CLEAR_MS = 2000;
const AUTOSAVE_SAVED_MS = 2000;

/** How a finished save reports: snackbar for explicit actions, the subtle indicator for text. */
export interface SaveOutcome {
  silent: boolean;
  successFeedback: SaveFeedback;
  hasNewerEdits: boolean;
}

/** Stable callbacks that move the backlog's save feedback (snackbar + text autosave indicator). */
export interface TasksFeedbackActions {
  beginSave: (silent: boolean) => void;
  /** Text edits are waiting for the debounce. */
  markTextPending: () => void;
  endSave: (outcome: SaveOutcome) => void;
  /** A failed save or a conflict: resets the text indicator and shows the error. */
  failSave: (message: string) => void;
  reportError: (message: string) => void;
  showTimed: (next: SaveFeedback) => void;
  clearFeedback: () => void;
  clearError: () => void;
}

export const errorText = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

/** Snackbar state, text-autosave indicator, and the timers that return both to idle. */
export const useTasksFeedback = () => {
  const [feedback, setFeedback] = useState<SaveFeedback>("idle");
  const [textAutosaveStatus, setTextAutosaveStatus] = useState<TextAutosaveStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const autosaveSavedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (autosaveSavedTimerRef.current) clearTimeout(autosaveSavedTimerRef.current);
    },
    []
  );

  const showTimed = useCallback((next: SaveFeedback) => {
    setFeedback(next);
    if (next === "saved" || next === "archived" || next === "restored") {
      window.setTimeout(() => setFeedback("idle"), FEEDBACK_CLEAR_MS);
    }
  }, []);

  const markTextAutosaved = useCallback(() => {
    if (autosaveSavedTimerRef.current) clearTimeout(autosaveSavedTimerRef.current);
    setTextAutosaveStatus("saved");
    autosaveSavedTimerRef.current = setTimeout(() => {
      setTextAutosaveStatus("idle");
      autosaveSavedTimerRef.current = null;
    }, AUTOSAVE_SAVED_MS);
  }, []);

  const actions = useMemo<TasksFeedbackActions>(
    () => ({
      beginSave: (silent) => {
        if (silent) setTextAutosaveStatus("pending");
        else setFeedback("saving");
        setErrorMessage(null);
      },
      markTextPending: () => setTextAutosaveStatus("pending"),
      endSave: ({ silent, successFeedback, hasNewerEdits }) => {
        if (!silent) showTimed(successFeedback);
        else if (hasNewerEdits) setTextAutosaveStatus("pending");
        else markTextAutosaved();
      },
      failSave: (message) => {
        setTextAutosaveStatus("idle");
        setFeedback("error");
        setErrorMessage(message);
      },
      reportError: (message) => {
        setFeedback("error");
        setErrorMessage(message);
      },
      showTimed,
      clearError: () => setErrorMessage(null),
      clearFeedback: () => {
        setFeedback("idle");
        setErrorMessage(null);
      },
    }),
    [showTimed, markTextAutosaved]
  );

  return { feedback, textAutosaveStatus, errorMessage, actions };
};
