import { useCallback, useEffect, useMemo, useRef } from "react";
import { replaceActiveTasks } from "@/features/tasks/services/appTasksApiService";
import type { AppTask, SaveFeedback } from "@/features/tasks/types/appTask.types";
import type { ActiveTasksStore } from "@/features/tasks/hooks/useActiveTasksStore";
import { errorText, type TasksFeedbackActions } from "@/features/tasks/hooks/useTasksFeedback";

const TEXT_SAVE_DEBOUNCE_MS = 1000;

export interface PersistOptions {
  successFeedback?: SaveFeedback;
  /** Text autosave — no blocking snackbar; uses textAutosaveStatus instead. */
  silent?: boolean;
}

/** Stable save operations on the active list; saves run one at a time, in call order. */
export interface ActiveTasksPersistence {
  persistActive: (tasks: AppTask[], options?: PersistOptions) => Promise<boolean>;
  /** Keep `tasks` as pending and save them once typing pauses. */
  scheduleTextSave: (tasks: AppTask[]) => void;
  cancelTextSaveTimer: () => void;
  /** Save pending text now (before any structural change). */
  flushDebounced: () => Promise<void>;
}

/** Serialized, conflict-checked saves of the active list with debounced text autosave. */
export const useActiveTasksPersistence = (
  enabled: boolean,
  store: ActiveTasksStore,
  feedback: TasksFeedbackActions
): ActiveTasksPersistence => {
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const persistChainRef = useRef<Promise<boolean>>(Promise.resolve(true));
  const persistRef = useRef<ActiveTasksPersistence["persistActive"] | null>(null);

  const cancelTextSaveTimer = useCallback(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = null;
  }, []);

  /** (Re)starts the debounce; when it fires, the pending list is saved silently. */
  const armTextSave = useCallback(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      const pending = store.pendingRef.current;
      if (pending) void persistRef.current?.(pending, { silent: true });
    }, TEXT_SAVE_DEBOUNCE_MS);
  }, [store]);

  const persistActive = useCallback(
    (tasks: AppTask[], options?: PersistOptions): Promise<boolean> => {
      const { successFeedback = "saved", silent = false } = options ?? {};
      const run = async (): Promise<boolean> => {
        if (!enabled) return false;
        feedback.beginSave(silent);
        if (!(await store.assertNoConflict())) return false;
        try {
          const saved = await replaceActiveTasks(tasks);
          const hasNewerEdits = store.applyPersistResult(saved, tasks);
          feedback.endSave({ silent, successFeedback, hasNewerEdits });
          if (hasNewerEdits && store.pendingRef.current) armTextSave();
          return true;
        } catch (error) {
          feedback.failSave(errorText(error));
          await store.loadActive();
          return false;
        }
      };
      persistChainRef.current = persistChainRef.current.then(run);
      return persistChainRef.current;
    },
    [enabled, store, feedback, armTextSave]
  );

  useEffect(() => {
    persistRef.current = persistActive;
  }, [persistActive]);

  const scheduleTextSave = useCallback(
    (tasks: AppTask[]) => {
      store.pendingRef.current = tasks;
      feedback.markTextPending();
      armTextSave();
    },
    [store, feedback, armTextSave]
  );

  const flushDebounced = useCallback(async () => {
    cancelTextSaveTimer();
    const pending = store.pendingRef.current;
    if (!pending) return;
    await persistActive(pending, { silent: true });
  }, [cancelTextSaveTimer, store, persistActive]);

  return useMemo(
    () => ({ persistActive, scheduleTextSave, cancelTextSaveTimer, flushDebounced }),
    [persistActive, scheduleTextSave, cancelTextSaveTimer, flushDebounced]
  );
};
