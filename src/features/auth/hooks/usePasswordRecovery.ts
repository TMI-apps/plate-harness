import { useEffect, useState } from "react";
import { getSupabase, isSupabaseConfigured } from "@/shared/services/supabaseService";

/** How long to wait for Supabase's PASSWORD_RECOVERY event before calling the link invalid. */
const RECOVERY_WAIT_MS = 3000;

/** Whether the reset-password page was opened from a valid recovery link. */
export interface PasswordRecoveryState {
  checkingRecovery: boolean;
  recoveryReady: boolean;
}

const isRecoveryHash = (hash: string): boolean =>
  new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash).get("type") === "recovery";

/**
 * Detects a password-recovery session: the link's `#type=recovery` hash, or Supabase's
 * PASSWORD_RECOVERY auth event within a short wait.
 */
export const usePasswordRecovery = (): PasswordRecoveryState => {
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [checkingRecovery, setCheckingRecovery] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setCheckingRecovery(false);
      return;
    }
    if (isRecoveryHash(window.location.hash)) {
      setRecoveryReady(true);
      setCheckingRecovery(false);
      return;
    }
    const {
      data: { subscription },
    } = getSupabase().auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecoveryReady(true);
        setCheckingRecovery(false);
      }
    });
    const timeoutId = window.setTimeout(() => setCheckingRecovery(false), RECOVERY_WAIT_MS);
    return () => {
      subscription.unsubscribe();
      window.clearTimeout(timeoutId);
    };
  }, []);

  return { checkingRecovery, recoveryReady };
};
