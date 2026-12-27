import { beforeEach, describe, expect, it, vi } from "vitest";
import { handleAuthStateChange, initializeSession } from "./useAuthSession";

const mockAuth = { getSession: vi.fn(), signInAnonymously: vi.fn() };

vi.mock("@/shared/services/supabaseService", () => ({
  getSupabase: vi.fn(() => ({ auth: mockAuth })),
  isSupabaseConfigured: vi.fn(() => true),
}));

describe("useAuthSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should stay signed out without asking for a guest session when a visitor has no session", async () => {
    mockAuth.getSession.mockResolvedValue({ data: { session: null }, error: null });

    await expect(initializeSession()).resolves.toEqual({ user: null, error: null });
    expect(mockAuth.signInAnonymously).not.toHaveBeenCalled();
  });

  it("should not ask for a guest session when the user signs out", async () => {
    await expect(handleAuthStateChange(null)).resolves.toEqual({ user: null, error: null });
    expect(mockAuth.signInAnonymously).not.toHaveBeenCalled();
  });
});
