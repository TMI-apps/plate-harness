import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, waitFor } from "@testing-library/react";
import { renderHookWithProviders } from "tests/test-utils";
import type { AppTask } from "@/features/tasks/types/appTask.types";
import { useAppTasksBacklog } from "@/features/tasks/hooks/useAppTasksBacklog";
import * as api from "@/features/tasks/services/appTasksApiService";

vi.mock("@/features/tasks/services/appTasksApiService", () => ({
  fetchActiveTasks: vi.fn(),
  fetchArchiveTasks: vi.fn(),
  replaceActiveTasks: vi.fn(),
  archiveActiveTaskAtIndex: vi.fn(),
  restoreArchiveTask: vi.fn(),
}));

const DEBOUNCE_MS = 1000;
const task = (title: string, status: AppTask["status"] = "to-do"): AppTask => ({
  title,
  description: "",
  status,
});

let disk: AppTask[];

const renderBacklog = async () => {
  const rendered = renderHookWithProviders(() => useAppTasksBacklog(true), {
    withRouter: false,
    withQueryClient: false,
  });
  await waitFor(() => expect(rendered.result.current.activeTasks).toHaveLength(disk.length));
  return rendered;
};

describe("useAppTasksBacklog", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    disk = [task("a"), task("b")];
    vi.mocked(api.fetchActiveTasks).mockImplementation(async () => disk);
    vi.mocked(api.fetchArchiveTasks).mockResolvedValue([]);
    vi.mocked(api.replaceActiveTasks).mockImplementation(async (tasks) => {
      disk = tasks;
      return tasks;
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("should save the latest text once when a row is edited twice within the debounce", async () => {
    const { result } = await renderBacklog();
    act(() => result.current.updateRowText(0, { title: "a1" }));
    act(() => result.current.updateRowText(0, { title: "a12" }));
    expect(result.current.textAutosaveStatus).toBe("pending");
    await act(() => vi.advanceTimersByTimeAsync(DEBOUNCE_MS));
    await waitFor(() => expect(result.current.textAutosaveStatus).toBe("saved"));
    expect(api.replaceActiveTasks).toHaveBeenCalledTimes(1);
    expect(api.replaceActiveTasks).toHaveBeenCalledWith([task("a12"), task("b")]);
  });

  it("should flush pending text before reordering when a row edit is still debounced", async () => {
    const { result } = await renderBacklog();
    act(() => result.current.updateRowText(0, { title: "a1" }));
    await act(() => result.current.reorderActive(0, 1));
    expect(api.replaceActiveTasks).toHaveBeenNthCalledWith(1, [task("a1"), task("b")]);
    expect(api.replaceActiveTasks).toHaveBeenNthCalledWith(2, [task("b"), task("a1")]);
    expect(result.current.activeTasks).toEqual([task("b"), task("a1")]);
    expect(result.current.feedback).toBe("saved");
  });

  it("should reload and report a conflict when the backlog changed on disk", async () => {
    const { result } = await renderBacklog();
    disk = [task("changed elsewhere")];
    await act(() => result.current.addTask());
    expect(api.replaceActiveTasks).not.toHaveBeenCalled();
    expect(result.current.activeTasks).toEqual([task("changed elsewhere")]);
    expect(result.current.feedback).toBe("error");
    expect(result.current.errorMessage).toMatch(/changed on disk/);
  });

  it("should archive through the archive endpoint when a task is set to done", async () => {
    vi.mocked(api.archiveActiveTaskAtIndex).mockResolvedValue({
      active: [task("b")],
      archive: [task("a", "done")],
    });
    const { result } = await renderBacklog();
    await act(() => result.current.setStatusAt(0, "done"));
    expect(api.archiveActiveTaskAtIndex).toHaveBeenCalledWith(0);
    expect(result.current.activeTasks).toEqual([task("b")]);
    expect(result.current.feedback).toBe("archived");
  });

  it("should add and delete rows when the snapshot matches disk", async () => {
    const { result } = await renderBacklog();
    await act(() => result.current.addTask());
    expect(result.current.activeTasks).toEqual([task("a"), task("b"), task("New task")]);
    await act(() => result.current.deleteActiveAt(0));
    expect(result.current.activeTasks).toEqual([task("b"), task("New task")]);
  });

  it("should show the archive newest first when a task is restored", async () => {
    vi.mocked(api.restoreArchiveTask).mockResolvedValue({
      active: [task("x", "in-progress"), task("a"), task("b")],
      archive: [task("old", "done"), task("new", "done")],
    });
    const { result } = await renderBacklog();
    await act(() => result.current.restoreAt(0, "in-progress"));
    expect(api.restoreArchiveTask).toHaveBeenCalledWith(0, "in-progress");
    expect(result.current.archiveTasks.map((t) => t.title)).toEqual(["new", "old"]);
    expect(result.current.feedback).toBe("restored");
  });

  it("should report the error and reload when saving fails", async () => {
    vi.mocked(api.replaceActiveTasks).mockRejectedValueOnce(new Error("disk full"));
    const { result } = await renderBacklog();
    await act(() => result.current.reorderActive(0, 1));
    expect(result.current.feedback).toBe("error");
    expect(result.current.errorMessage).toBe("disk full");
    expect(result.current.activeTasks).toEqual([task("a"), task("b")]);
  });
});
