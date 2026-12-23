/**
 * In-repo dev backlog SSOT (coding agents + /tasks UI):
 * - Active: src/config/app-tasks.json (to-do | in-progress only)
 * - Archive: src/config/app-tasks-archive.json (status done only)
 */

export type ActiveTaskStatus = "to-do" | "in-progress";
export type TaskStatus = ActiveTaskStatus | "done";

/** On-disk contract shared by agents and `/tasks`: the parser rejects any key not listed here. */
export interface AppTask {
  title: string;
  description: string;
  status: TaskStatus;
  /**
   * Shared by the slices of one outcome that a size cut spread over several laps, so its goal and
   * order survive the first lap's folder (`.agents/skills/loop-refine/references/outcome-slices.md`).
   * Optional: rows without it round-trip unchanged.
   */
  outcome?: string;
}

/** The backlog's two lists: open work (app-tasks.json) and the completion archive. */
export interface TaskLists {
  active: AppTask[];
  archive: AppTask[];
}

export type SaveFeedback = "idle" | "saving" | "saved" | "archived" | "restored" | "error";

/** Background text autosave — subtle UI only (not the main snackbar). */
export type TextAutosaveStatus = "idle" | "pending" | "saved";
