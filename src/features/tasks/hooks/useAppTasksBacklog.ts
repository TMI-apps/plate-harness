import { useCallback, useEffect, useState } from "react";
import { orderArchiveNewestFirst } from "@/features/tasks/services/appTasksDomain";
import {
  archiveActiveTaskAtIndex,
  fetchArchiveTasks,
  restoreArchiveTask,
} from "@/features/tasks/services/appTasksApiService";
import type { ActiveTaskStatus, AppTask } from "@/features/tasks/types/appTask.types";
import { errorText, useTasksFeedback } from "@/features/tasks/hooks/useTasksFeedback";
import { useActiveTasksStore } from "@/features/tasks/hooks/useActiveTasksStore";
import { useActiveTasksPersistence } from "@/features/tasks/hooks/useActiveTasksPersistence";
import { useActiveTaskEdits } from "@/features/tasks/hooks/useActiveTaskEdits";

export type TasksView = "active" | "archive";

/**
 * The in-repo backlog page: active list (dirty-aware autosave, conflict check against disk),
 * archive, and moving tasks between them. Composes the feedback, store, persistence and edit hooks.
 */
export const useAppTasksBacklog = (enabled: boolean) => {
  const [view, setView] = useState<TasksView>("active");
  const [archiveTasks, setArchiveTasks] = useState<AppTask[]>([]);
  const { feedback, textAutosaveStatus, errorMessage, actions } = useTasksFeedback();
  const { activeTasks, store } = useActiveTasksStore(actions.failSave);
  const persistence = useActiveTasksPersistence(enabled, store, actions);
  const edits = useActiveTaskEdits(store, persistence);

  const loadView = useCallback(
    async (target: TasksView) => {
      if (target === "active") await store.loadActive();
      else setArchiveTasks(await fetchArchiveTasks());
    },
    [store]
  );

  const reloadForView = useCallback(async () => {
    if (!enabled) return;
    actions.clearError();
    try {
      await loadView(view);
    } catch (error) {
      actions.reportError(error instanceof Error ? error.message : "Failed to load tasks.");
    }
  }, [enabled, view, loadView, actions]);

  useEffect(() => {
    if (!enabled) return;
    void reloadForView();
    const onFocus = () => {
      if (!store.pendingRef.current) void reloadForView();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [enabled, reloadForView, store]);

  const changeView = useCallback(
    async (next: TasksView) => {
      await persistence.flushDebounced();
      setView(next);
      actions.clearError();
      if (enabled) await loadView(next);
    },
    [enabled, persistence, loadView, actions]
  );

  const setStatusAt = useCallback(
    async (index: number, status: AppTask["status"]) => {
      await persistence.flushDebounced();
      if (status !== "done") {
        const next = store.activeTasksRef.current.map((task, i) =>
          i === index ? { ...task, status } : task
        );
        await persistence.persistActive(next);
        return;
      }
      actions.beginSave(false);
      if (!(await store.assertNoConflict())) return;
      try {
        store.adoptTasks((await archiveActiveTaskAtIndex(index)).active);
        actions.showTimed("archived");
      } catch (error) {
        actions.reportError(errorText(error));
        await store.loadActive();
      }
    },
    [store, persistence, actions]
  );

  const restoreAt = useCallback(
    async (displayIndex: number, status: ActiveTaskStatus) => {
      actions.beginSave(false);
      try {
        const result = await restoreArchiveTask(displayIndex, status);
        store.adoptTasks(result.active);
        setArchiveTasks(orderArchiveNewestFirst(result.archive));
        actions.showTimed("restored");
      } catch (error) {
        actions.reportError(errorText(error));
        setArchiveTasks(await fetchArchiveTasks());
      }
    },
    [store, actions]
  );

  return {
    view,
    activeTasks,
    archiveTasks,
    feedback,
    textAutosaveStatus,
    errorMessage,
    clearFeedback: actions.clearFeedback,
    changeView,
    ...edits,
    setStatusAt,
    restoreAt,
    reloadForView,
  };
};
