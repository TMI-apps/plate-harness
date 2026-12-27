import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import {
  serializeTasksBaseline,
  tasksMatchBaseline,
} from "@/features/tasks/services/appTasksDomain";
import { fetchActiveTasks } from "@/features/tasks/services/appTasksApiService";
import type { AppTask } from "@/features/tasks/types/appTask.types";

const CONFLICT_MESSAGE = "Backlog changed on disk. Reloaded — retry your edit.";

/** Stable handle on the active list: the refs async saves read, and the ways to replace it. */
export interface ActiveTasksStore {
  /** Edits typed but not yet saved; null when the list matches what was last sent. */
  pendingRef: MutableRefObject<AppTask[] | null>;
  activeTasksRef: MutableRefObject<AppTask[]>;
  /** Show `tasks` as the saved list and make them the baseline for conflict checks. */
  adoptTasks: (tasks: AppTask[]) => void;
  /** The list the next edit builds on: pending edits first, else the shown list. */
  readSnapshot: () => AppTask[];
  loadActive: () => Promise<AppTask[]>;
  /** False (and the disk list shown) when the file changed since the last load or save. */
  assertNoConflict: () => Promise<boolean>;
  /** Applies a save's result; true when newer edits arrived while it was in flight. */
  applyPersistResult: (saved: AppTask[], sent: AppTask[]) => boolean;
}

/** Active backlog list plus the baseline that detects edits made outside this tab. */
export const useActiveTasksStore = (onConflict: (message: string) => void) => {
  const [activeTasks, setActiveTasks] = useState<AppTask[]>([]);
  const baselineRef = useRef("");
  const activeTasksRef = useRef<AppTask[]>([]);
  const pendingRef = useRef<AppTask[] | null>(null);

  useEffect(() => {
    activeTasksRef.current = activeTasks;
  }, [activeTasks]);

  const adoptTasks = useCallback((tasks: AppTask[]) => {
    setActiveTasks(tasks);
    activeTasksRef.current = tasks;
    baselineRef.current = serializeTasksBaseline(tasks);
    pendingRef.current = null;
  }, []);

  const loadActive = useCallback(async () => {
    const tasks = await fetchActiveTasks();
    adoptTasks(tasks);
    return tasks;
  }, [adoptTasks]);

  const assertNoConflict = useCallback(async (): Promise<boolean> => {
    const disk = await fetchActiveTasks();
    if (tasksMatchBaseline(disk, baselineRef.current)) return true;
    adoptTasks(disk);
    onConflict(CONFLICT_MESSAGE);
    return false;
  }, [adoptTasks, onConflict]);

  const applyPersistResult = useCallback((saved: AppTask[], sent: AppTask[]): boolean => {
    const pendingNow = pendingRef.current;
    baselineRef.current = serializeTasksBaseline(saved);
    if (
      pendingNow !== null &&
      serializeTasksBaseline(pendingNow) !== serializeTasksBaseline(sent)
    ) {
      return true;
    }
    setActiveTasks(saved);
    activeTasksRef.current = saved;
    pendingRef.current = null;
    return false;
  }, []);

  const store = useMemo<ActiveTasksStore>(
    () => ({
      pendingRef,
      activeTasksRef,
      adoptTasks,
      readSnapshot: () => pendingRef.current ?? activeTasksRef.current,
      loadActive,
      assertNoConflict,
      applyPersistResult,
    }),
    [adoptTasks, loadActive, assertNoConflict, applyPersistResult]
  );

  return { activeTasks, store };
};
