import { getSupabase, isSupabaseConfigured } from "@/shared/services/supabaseService";
import { mapProviderUserToAppUser } from "@/shared/utils/userUtils";
import type { User } from "@/features/auth/types/auth.types";
import type { SupabaseUser } from "@/shared/services/supabaseService";

/**
 * Initialize authentication session. A visitor without a session stays signed out:
 * the app asks for no anonymous session (anonymous-signins D1).
 */
const handleSessionResult = (session: { user: SupabaseUser } | null): User | null =>
  session?.user ? mapProviderUserToAppUser(session.user) : null;

export const initializeSession = async (): Promise<{
  user: User | null;
  error: string | null;
}> => {
  if (!isSupabaseConfigured()) {
    return { user: null, error: null };
  }

  try {
    const supabase = getSupabase();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const user = handleSessionResult(session);
    return { user, error: null };
  } catch (err) {
    return {
      user: null,
      error: err instanceof Error ? err.message : "Failed to initialize authentication",
    };
  }
};

/**
 * Handle auth state change event
 */
export const handleAuthStateChange = async (
  session: { user: SupabaseUser } | null
): Promise<{ user: User | null; error: string | null }> => {
  return { user: handleSessionResult(session), error: null };
};
