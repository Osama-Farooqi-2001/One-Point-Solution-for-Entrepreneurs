/**
 * Auth session helpers — no passwords/OTPs stored in localStorage.
 * Temporary current password is held in memory only for the setup page.
 */

import { getDashboardByRole, normalizeDashboardRole } from "./dashboardUtils";

export const AUTH_MODE = {
  NORMAL: "NORMAL_AUTHENTICATION",
  TEMPORARY: "TEMPORARY_PASSWORD_AUTHENTICATION",
  PASSWORD_SETUP_REQUIRED: "PASSWORD_SETUP_REQUIRED",
};

const KEYS = {
  mode: "authMode",
  requiresPasswordChange: "requiresPasswordChange",
  requiresProfileCompletion: "requiresProfileCompletion",
  token: "token",
  dashboardRoute: "dashboardRoute",
  redirectTo: "redirectTo",
};

/** Auth-related keys cleared on logout (never wipe unrelated localStorage). */
const AUTH_STORAGE_KEYS = [
  KEYS.mode,
  KEYS.requiresPasswordChange,
  KEYS.requiresProfileCompletion,
  KEYS.token,
  KEYS.dashboardRoute,
  KEYS.redirectTo,
  "token",
  "userId",
  "UserId",
  "role",
  "Role",
  "username",
  "email",
  "isSuperAdmin",
  "refreshToken",
];

/** Admins / super-admins never use the profile-completion gate. */
export function isAdminSession() {
  if (localStorage.getItem("isSuperAdmin") === "true") return true;
  return normalizeDashboardRole(localStorage.getItem("role") ?? "") === "admin";
}

/**
 * Backend-authoritative profile completion gate.
 * Admins / super-admins are never blocked.
 */
export function isProfileCompletionRequired() {
  if (isAdminSession()) return false;
  return localStorage.getItem(KEYS.requiresProfileCompletion) === "true";
}

export function setProfileCompletionRequired(required) {
  if (isAdminSession()) {
    localStorage.setItem(KEYS.requiresProfileCompletion, "false");
    return false;
  }
  const next = Boolean(required);
  localStorage.setItem(KEYS.requiresProfileCompletion, String(next));
  return next;
}

/** Only real dashboard paths are valid home routes. */
export function sanitizeDashboardRoute(route, role, isSuperAdmin = false) {
  const normalizedRole = normalizeDashboardRole(
    role ?? localStorage.getItem("role") ?? "user"
  );
  const superAdmin =
    Boolean(isSuperAdmin) || localStorage.getItem("isSuperAdmin") === "true";
  const fallback = getDashboardByRole(normalizedRole, superAdmin);

  if (!route || typeof route !== "string") return fallback;

  const trimmed = route.trim().replace(/\/+$/, "") || "/dashboard";
  if (
    trimmed === "/login" ||
    trimmed === "/profile/complete" ||
    trimmed === "/setup-password" ||
    trimmed === "/change-password" ||
    !trimmed.startsWith("/dashboard")
  ) {
    return fallback;
  }

  return trimmed === "/dashboard" ? fallback : trimmed;
}

export function persistDashboardSession({
  role,
  isSuperAdmin,
  dashboardRoute,
  username,
  email,
  redirectTo,
  requiresProfileCompletion,
} = {}) {
  const normalizedRole = normalizeDashboardRole(
    role ?? localStorage.getItem("role") ?? "user"
  );
  const superAdmin = Boolean(
    isSuperAdmin ?? localStorage.getItem("isSuperAdmin") === "true"
  );
  const safeRoute = sanitizeDashboardRoute(
    dashboardRoute,
    normalizedRole,
    superAdmin
  );

  localStorage.setItem("role", normalizedRole);
  localStorage.setItem("isSuperAdmin", String(superAdmin));
  localStorage.setItem(KEYS.dashboardRoute, safeRoute);

  const completionRequired =
    superAdmin || normalizedRole === "admin"
      ? false
      : requiresProfileCompletion === undefined
        ? isProfileCompletionRequired()
        : Boolean(requiresProfileCompletion);
  localStorage.setItem(KEYS.requiresProfileCompletion, String(completionRequired));

  if (username != null && String(username).trim()) {
    localStorage.setItem("username", String(username).trim());
  }
  if (email != null && String(email).trim()) {
    localStorage.setItem("email", String(email).trim().toLowerCase());
  }
  if (redirectTo != null) {
    const nextRedirect = String(redirectTo || "");
    localStorage.setItem(
      KEYS.redirectTo,
      nextRedirect.startsWith("/dashboard") ? nextRedirect : safeRoute
    );
  }

  return {
    role: normalizedRole,
    isSuperAdmin: superAdmin,
    requiresProfileCompletion: completionRequired,
    dashboardRoute: safeRoute,
  };
}

/** In-memory only — cleared after password setup or logout. Never logged. */
let pendingCurrentPassword = null;

export function setPendingCurrentPassword(password) {
  pendingCurrentPassword = typeof password === "string" ? password : null;
}

export function peekPendingCurrentPassword() {
  return pendingCurrentPassword;
}

/** Read once and clear from memory. */
export function takePendingCurrentPassword() {
  const value = pendingCurrentPassword;
  pendingCurrentPassword = null;
  return value;
}

export function clearPendingCurrentPassword() {
  pendingCurrentPassword = null;
}

export function getAuthMode() {
  return localStorage.getItem(KEYS.mode) || AUTH_MODE.NORMAL;
}

export function isPasswordSetupRequired() {
  return (
    localStorage.getItem(KEYS.requiresPasswordChange) === "true" ||
    getAuthMode() === AUTH_MODE.PASSWORD_SETUP_REQUIRED ||
    getAuthMode() === AUTH_MODE.TEMPORARY
  );
}

export function hasAuthToken() {
  return Boolean(localStorage.getItem(KEYS.token));
}

/**
 * Apply login response flags to session storage (no secrets).
 */
export function applyLoginSession(data, options = {}) {
  const requiresPasswordChange = Boolean(
    data?.requiresPasswordChange ??
      data?.RequiresPasswordChange ??
      options.requiresPasswordChange
  );

  const requiresProfileCompletion = Boolean(
    data?.profileCompletionRequired ??
      data?.ProfileCompletionRequired ??
      data?.requiresProfileCompletion ??
      data?.RequiresProfileCompletion ??
      options.requiresProfileCompletion
  );

  localStorage.setItem(KEYS.token, data?.token ?? "");
  localStorage.setItem("userId", data?.userId ?? data?.id ?? data?.username ?? "");
  localStorage.setItem(KEYS.requiresPasswordChange, String(requiresPasswordChange));

  persistDashboardSession({
    role: data?.role ?? "user",
    isSuperAdmin: data?.isSuperAdmin,
    dashboardRoute: data?.dashboardRoute ?? options.dashboardRoute,
    username: data?.username ?? "",
    email: data?.email ?? data?.Email ?? options.email ?? "",
    redirectTo: data?.redirectTo ?? "",
    requiresProfileCompletion,
  });

  if (requiresPasswordChange) {
    localStorage.setItem(KEYS.mode, AUTH_MODE.PASSWORD_SETUP_REQUIRED);
  } else {
    localStorage.setItem(KEYS.mode, AUTH_MODE.NORMAL);
    clearPendingCurrentPassword();
  }

  return { requiresPasswordChange, requiresProfileCompletion };
}

export function clearPasswordSetupRequired() {
  localStorage.setItem(KEYS.requiresPasswordChange, "false");
  localStorage.setItem(KEYS.mode, AUTH_MODE.NORMAL);
  clearPendingCurrentPassword();
}

export function clearAuthSession() {
  clearPendingCurrentPassword();
  for (const key of AUTH_STORAGE_KEYS) {
    localStorage.removeItem(key);
  }
}

/** Dashboard deep-link for mandatory profile completion (Account Settings). */
export function getProfileCompletionRoute() {
  const home = resolveHomeDashboardRoute();
  const base = home.startsWith("/dashboard") ? home : "/dashboard";
  // Admin-created users land here on first login, e.g.
  // /dashboard/courier?view=profile-settings&complete=1
  return `${base}?view=profile-settings&complete=1`;
}

/** Post-auth destination — setup-password, profile completion, or dashboard. */
export function getPostAuthRoute(data = {}) {
  if (isPasswordSetupRequired() || data.requiresPasswordChange) {
    return "/setup-password";
  }

  // Admins never go through Complete Profile.
  if (!isAdminSession()) {
    if (
      isProfileCompletionRequired() ||
      data.profileCompletionRequired ||
      data.requiresProfileCompletion
    ) {
      const backendRedirect = String(data.redirectTo || "").trim();
      if (
        backendRedirect.startsWith("/dashboard") &&
        backendRedirect.includes("view=profile-settings") &&
        backendRedirect.includes("complete=1")
      ) {
        return backendRedirect;
      }
      return getProfileCompletionRoute();
    }
  }

  return sanitizeDashboardRoute(
    data.dashboardRoute || localStorage.getItem(KEYS.dashboardRoute),
    data.role || localStorage.getItem("role"),
    data.isSuperAdmin ?? localStorage.getItem("isSuperAdmin") === "true"
  );
}

export function resolveHomeDashboardRoute() {
  return sanitizeDashboardRoute(
    localStorage.getItem(KEYS.dashboardRoute),
    localStorage.getItem("role"),
    localStorage.getItem("isSuperAdmin") === "true"
  );
}
