import { useState } from "react";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { useAuthContext } from "@/shared/context/AuthContext";
import { useAuthRedirect } from "@/features/auth/hooks/useAuthRedirect";
import { PASSWORD_RESET_SENT_MESSAGE } from "@/features/auth/types/authMessages";
import { useEmailAuthValidation } from "@/features/auth/hooks/useEmailAuthValidation";
import type { LoginCredentials, SignUpCredentials } from "@/features/auth/types/auth.types";
import { formInlineAlertSx, formStackSpacing } from "@/shared/theme/appViewLayout";

import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import Link from "@mui/material/Link";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";

type EmailAuthMode = "sign-in" | "sign-up" | "forgot-password";

interface EmailAuthFormProps {
  authDisabled?: boolean;
}

const compactFieldSx = {
  "& .MuiInputBase-root": { fontSize: { xs: "0.875rem", sm: "1rem" } },
};

interface CompactFieldProps {
  label: string;
  type: "email" | "password";
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
}

/** Required, dense text field used for the email and password inputs. */
const CompactField = ({ label, type, value, onChange, autoComplete }: CompactFieldProps) => (
  <Input
    label={label}
    type={type}
    value={value}
    onChange={(event: React.ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
    required
    fullWidth
    size="small"
    margin="dense"
    autoComplete={autoComplete}
    sx={compactFieldSx}
  />
);

interface FormMessagesProps {
  error: string | null;
  success: string | null;
}

const FormMessages = ({ error, success }: FormMessagesProps) => (
  <>
    {error && (
      <Alert severity="error" sx={formInlineAlertSx}>
        {error}
      </Alert>
    )}
    {success && (
      <Alert severity="success" sx={formInlineAlertSx}>
        {success}
      </Alert>
    )}
  </>
);

const getSubmitLabel = (mode: EmailAuthMode, loading: boolean): string => {
  if (loading) return "Please wait…";
  if (mode === "forgot-password") return "Send reset link";
  if (mode === "sign-up") return "Create account";
  return "Sign in with email";
};

interface ModeLinkProps {
  mode: EmailAuthMode;
  onModeChange: (mode: EmailAuthMode) => void;
}

/** "Forgot password?" under sign-in, "Back to sign in" under forgot-password. */
const ModeLink = ({ mode, onModeChange }: ModeLinkProps) => {
  if (mode === "sign-up") return null;
  const isForgotMode = mode === "forgot-password";
  return (
    <Box sx={{ mt: 0.5, textAlign: isForgotMode ? "left" : "right" }}>
      <Link
        component="button"
        type="button"
        variant="caption"
        onClick={() => onModeChange(isForgotMode ? "sign-in" : "forgot-password")}
      >
        {isForgotMode ? "Back to sign in" : "Forgot password?"}
      </Link>
    </Box>
  );
};

export const EmailAuthForm = ({ authDisabled = false }: EmailAuthFormProps) => {
  const { login, signUp, requestPasswordReset, loading, clearAuthError } = useAuthContext();
  const { validateEmailField, validatePasswordField } = useEmailAuthValidation();
  const resetRedirect = useAuthRedirect();
  const [mode, setMode] = useState<EmailAuthMode>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isForgotMode = mode === "forgot-password";

  const clearMessages = () => {
    setValidationError(null);
    setSuccessMessage(null);
    clearAuthError();
  };

  const handleModeChange = (newMode: EmailAuthMode | null) => {
    if (!newMode) return;
    setMode(newMode);
    clearMessages();
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (authDisabled) return;
    clearMessages();

    const fieldError =
      validateEmailField(email) ?? (isForgotMode ? null : validatePasswordField(password));
    if (fieldError) {
      setValidationError(fieldError);
      return;
    }

    if (isForgotMode) {
      if (await requestPasswordReset(email)) setSuccessMessage(PASSWORD_RESET_SENT_MESSAGE);
      return;
    }

    resetRedirect();
    const credentials: LoginCredentials & SignUpCredentials = { email: email.trim(), password };
    await (mode === "sign-up" ? signUp(credentials) : login(credentials));
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ width: "100%" }}>
      {!isForgotMode && (
        <ToggleButtonGroup
          value={mode}
          exclusive
          onChange={(_, newMode: EmailAuthMode | null) => handleModeChange(newMode)}
          fullWidth
          size="small"
          sx={{ mb: formStackSpacing.section }}
        >
          <ToggleButton value="sign-in">Sign in</ToggleButton>
          <ToggleButton value="sign-up">Sign up</ToggleButton>
        </ToggleButtonGroup>
      )}

      <FormMessages error={validationError} success={successMessage} />

      <CompactField
        label="Email"
        type="email"
        value={email}
        onChange={setEmail}
        autoComplete="email"
      />

      {!isForgotMode && (
        <CompactField
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
        />
      )}

      <ModeLink mode={mode} onModeChange={handleModeChange} />

      <Button
        type="submit"
        variant="contained"
        fullWidth
        disabled={loading || authDisabled}
        sx={{ mt: formStackSpacing.section }}
      >
        {getSubmitLabel(mode, loading)}
      </Button>

      {mode === "sign-up" && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ mt: 1, display: "block", lineHeight: 1.35 }}
        >
          By creating an account you agree to our terms of service.
        </Typography>
      )}
    </Box>
  );
};
