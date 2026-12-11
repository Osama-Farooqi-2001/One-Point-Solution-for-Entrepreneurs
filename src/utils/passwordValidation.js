/**
 * Shared password rules — match existing Signup/ResetPassword strength meter + Identity min 8.
 * Frontend validation must stay in sync with PASSWORD_RULES below.
 */

export const PASSWORD_MIN_LENGTH = 8;

/**
 * Authoritative frontend password requirements.
 * Derived from existing getPasswordStrength / validateNewPassword checks in this app.
 */
export const PASSWORD_RULES = [
  {
    id: "length",
    label: `Minimum ${PASSWORD_MIN_LENGTH} characters`,
    test: (password) => String(password || "").length >= PASSWORD_MIN_LENGTH,
  },
  {
    id: "uppercase",
    label: "At least one uppercase letter",
    test: (password) => /[A-Z]/.test(String(password || "")),
  },
  {
    id: "number",
    label: "At least one number",
    test: (password) => /[0-9]/.test(String(password || "")),
  },
  {
    id: "special",
    label: "At least one special character",
    test: (password) => /[^A-Za-z0-9]/.test(String(password || "")),
  },
];

export function getPasswordStrength(password) {
  if (!password) return { label: "", level: 0 };

  let score = 0;
  if (password.length >= PASSWORD_MIN_LENGTH) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { label: "Weak", level: 1 };
  if (score === 2) return { label: "Fair", level: 2 };
  if (score === 3) return { label: "Good", level: 3 };
  return { label: "Strong", level: 4 };
}

export const PASSWORD_STRENGTH_COLORS = [
  "",
  "bg-red-400",
  "bg-amber-400",
  "bg-blue-500",
  "bg-emerald-500",
];

/**
 * Validate password against PASSWORD_RULES only (no confirm).
 * Use on Signup / Reset Password.
 */
export function validatePassword(password) {
  if (!password || !String(password).trim()) {
    return "Password is required.";
  }

  for (const rule of PASSWORD_RULES) {
    if (!rule.test(password)) {
      return `${rule.label}.`;
    }
  }

  return "";
}

/**
 * Validate new password + confirmation (Setup New Password only).
 * Returns an error string, or "" when valid.
 */
export function validateNewPassword(password, confirmPassword) {
  const passwordError = validatePassword(password);
  if (passwordError) return passwordError;

  if (!confirmPassword || !String(confirmPassword).trim()) {
    return "Please confirm your password.";
  }

  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }

  return "";
}

/**
 * Validate email format (trim first). Returns error string or "".
 */
export function validateEmail(email) {
  const trimmed = String(email ?? "").trim();
  if (!trimmed) {
    return "Email is required.";
  }

  // Reject spaces and obviously broken shapes (abc@, @gmail.com, abc@gmail, etc.).
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!pattern.test(trimmed)) {
    return "Enter a valid email address (example: you@example.com).";
  }

  return "";
}
