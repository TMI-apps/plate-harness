import { useCallback, useMemo } from "react";
import { applyPendingRowEdit } from "@/features/tasks/services/appTasksDomain";
import type { AppTask } from "@/features/tasks/types/appTask.types";
import type { ActiveTasksStore } from "@/features/tasks/hooks/useActiveTasksStore";
import type { ActiveTasksPersistence } from "@/features/tasks/hooks/useActiveTasksPersistence";

type TaskTextPatch = Partial<Pick<AppTask, "title" | "description">>;
const NEW_TASK: AppTask = { title: "New task", description: "", status: "to-do" };

/** Row-level edits of the active list: text (debounced or flushed), reorder, add, delete. */
export const useActiveTaskEdits = (
  store: ActiveTasksStore,
  persistence: ActiveTasksPersistence
) => {
  const { persistActive, scheduleTextSave, cancelTextSaveTimer, flushDebounced } = persistence;

  const updateRowText = useCallback(
    (rowIndex: number, patch: TaskTextPatch) => {
      scheduleTextSave(applyPendingRowEdit(store.readSnapshot(), rowIndex, patch));
    },
    [store, scheduleTextSave]
  );

  const flushRowText = useCallback(
    async (rowIndex: number, patch: TaskTextPatch) => {
      const snapshot = applyPendingRowEdit(store.readSnapshot(), rowIndex, patch);
      store.pendingRef.current = snapshot;
      cancelTextSaveTimer();
      await persistActive(snapshot, { silent: true });
    },
    [store, cancelTextSaveTimer, persistActive]
  );

  const reorderActive = useCallback(
    async (fromIndex: number, toIndex: number) => {
      await flushDebounced();
      const next = [...store.activeTasksRef.current];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      await persistActive(next);
    },
    [store, flushDebounced, persistActive]
  );

  const deleteActiveAt = useCallback(
    async (index: number) => {
      cancelTextSaveTimer();
      const base = store.readSnapshot();
      if (index < 0 || index >= base.length) return;
      store.pendingRef.current = null;
      await persistActive(base.filter((_, i) => i !== index));
    },
    [store, cancelTextSaveTimer, persistActive]
  );

  const addTask = useCallback(async () => {
    cancelTextSaveTimer();
    const base = store.readSnapshot();
    store.pendingRef.current = null;
    await persistActive([...base, NEW_TASK]);
  }, [store, cancelTextSaveTimer, persistActive]);

  return useMemo(
    () => ({ updateRowText, flushRowText, reorderActive, deleteActiveAt, addTask }),
    [updateRowText, flushRowText, reorderActive, deleteActiveAt, addTask]
  );
};
