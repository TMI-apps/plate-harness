import type { AuthError } from "@/shared/services/supabaseService";
import { getErrorMessage } from "@/shared/utils/errorUtils";
import {
  DUPLICATE_SIGNUP_MESSAGE,
  GENERIC_AUTH_ERROR_MESSAGE,
} from "@/features/auth/types/authMessages";

export { DUPLICATE_SIGNUP_MESSAGE };

interface AuthErrorRule {
  /** Supabase `error.code`, when the error kind has one. */
  code?: string;
  /** Lowercase fragments matched against the error message. */
  fragments: string[];
  userMessage: string;
}

/** First match wins; order is the precedence. */
const AUTH_ERROR_RULES: AuthErrorRule[] = [
  {
    code: "invalid_credentials",
    fragments: ["invalid login credentials", "invalid credentials", "invalid email or password"],
    userMessage: "Invalid email or password.",
  },
  {
    code: "email_not_confirmed",
    fragments: ["email not confirmed", "email_not_confirmed"],
    userMessage: "Please confirm your email address before signing in.",
  },
  {
    code: "user_already_registered",
    fragments: ["user already registered", "already been registered", "already registered"],
    userMessage:
      "An account with this email already exists. Sign in with Google or reset your password.",
  },
  {
    code: "weak_password",
    fragments: ["weak password", "password should be at least"],
    userMessage: "Password is too weak. Use at least 6 characters.",
  },
  {
    code: "over_request_rate_limit",
    fragments: ["rate limit", "too many requests", "over_request_rate_limit"],
    userMessage: "Too many attempts. Please wait a few minutes and try again.",
  },
  {
    fragments: ["failed to fetch", "network", "networkerror", "connection", "timeout"],
    userMessage: "Network error. Please check your connection and try again.",
  },
];

const containsAny = (message: string, fragments: string[]): boolean =>
  fragments.some((fragment) => message.includes(fragment));

const getErrorCode = (error: unknown): string | undefined => {
  if (error && typeof error === "object" && "code" in error) {
    const code = (error as AuthError).code;
    return typeof code === "string" ? code.toLowerCase() : undefined;
  }
  return undefined;
};

/**
 * Maps Supabase and client auth errors to safe English user-facing strings.
 */
export const mapAuthError = (error: unknown): string => {
  const originalMessage = getErrorMessage(error);
  const message = originalMessage.toLowerCase();
  const code = getErrorCode(error);

  const rule = AUTH_ERROR_RULES.find(
    (candidate) =>
      (candidate.code !== undefined && candidate.code === code) ||
      containsAny(message, candidate.fragments)
  );
  if (rule) {
    return rule.userMessage;
  }

  if (message.includes("supabase") && message.includes("configured")) {
    return "Authentication requires Supabase to be configured.";
  }

  return originalMessage || GENERIC_AUTH_ERROR_MESSAGE;
};
