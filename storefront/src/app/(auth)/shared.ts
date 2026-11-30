export const INPUT_CLASSES =
  "w-full border border-black/10 bg-cream px-4 py-3 font-sans text-sm text-ink placeholder:text-muted focus:border-forest focus:outline-none";

/** Supabase auth error codes, rendered in the atelier's voice. */
const AUTH_ERROR_LABELS: Record<string, string> = {
  email_exists: "An account with this email already exists. Please sign in instead.",
  user_already_exists: "An account with this email already exists. Please sign in instead.",
  invalid_credentials: "Incorrect email or password.",
  email_not_confirmed:
    "This account has not been confirmed yet. Check your inbox for the confirmation link.",
  otp_expired: "That link has expired. Please request a new one.",
  invalid_otp: "The code you entered is incorrect.",
  weak_password: "That password does not meet the requirements shown below.",
  same_password: "Please choose a password you have not used here before.",
  over_email_send_rate_limit: "Too many emails just now. Please wait a moment and try again.",
  over_request_rate_limit: "Too many attempts. Please wait a moment and try again.",
  validation_failed: "Please check the details and try again.",
};

export const formatAuthError = (error: unknown, fallback?: string): string => {
  if (error instanceof Error) {
    const code = (error as Error & { code?: string }).code;
    if (code && AUTH_ERROR_LABELS[code]) return AUTH_ERROR_LABELS[code];
    return error.message;
  }
  return fallback ?? "Something went wrong. Please try again.";
};
