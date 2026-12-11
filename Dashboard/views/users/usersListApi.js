// usersListApi.js — API + helpers for Manage Users (server-side filter/search).

import {
  fetchAdminUsers,
  updateAdminUserActive,
  exportAdminUsersExcel,
} from "../../../src/api/adminApi";
import { fetchAssignableRoles, getApiErrorMessage } from "../../../src/api/authApi";
import {
  isExcludedSuperAdminUser,
  normalizeApiRole,
} from "../../../src/api/apiUtils";
import {
  resolveVerificationStatus,
  verificationBadgeClasses,
} from "../../../src/utils/verificationStatus";

/** True when this account must never appear in Manage Users. */
export function isExcludedSuperAdmin(user) {
  return isExcludedSuperAdminUser(user);
}

export function isSuperAdminRoleName(name) {
  const key = String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
  return key === "superadmin" || key.includes("superadmin");
}

function matchesStatusFilter(user, status) {
  const key = String(status || "all").trim().toLowerCase();
  if (!key || key === "all") return true;
  const resolved = resolveVerificationStatus(user).toLowerCase();
  return resolved === key;
}

export async function loadUsers({ search = "", role = "all", status = "all" } = {}) {
  // Never request Super Admin via role filter
  if (isSuperAdminRoleName(role)) {
    return [];
  }

  const list = await fetchAdminUsers({ search, role, status });
  return (Array.isArray(list) ? list : [])
    .filter((u) => !isExcludedSuperAdmin(u))
    .filter((u) => matchesStatusFilter(u, status));
}

export async function loadRoleFilterOptions() {
  try {
    const roles = await fetchAssignableRoles();
    return roles
      .map((r) => normalizeApiRole(r.name) || r.name)
      .filter(Boolean)
      .filter((name) => !isSuperAdminRoleName(name));
  } catch {
    return [];
  }
}

export async function setUserActiveStatus(userId, isActive) {
  return updateAdminUserActive(userId, isActive);
}

export async function exportUsersExcel({ search = "", role = "all", status = "all" } = {}) {
  if (isSuperAdminRoleName(role)) {
    throw new Error("Super Admin accounts cannot be exported.");
  }
  return exportAdminUsersExcel({ search, role, status });
}

export function getVerificationLabel(user) {
  return resolveVerificationStatus(user);
}

export function getVerificationColor(label) {
  return verificationBadgeClasses(label);
}

export function formatRoles(user) {
  const roles =
    Array.isArray(user?.roles) && user.roles.length > 0
      ? user.roles
      : user?.role
        ? [user.role]
        : [];
  const visible = roles.filter((r) => !isSuperAdminRoleName(r));
  if (visible.length === 0) return "—";
  return visible
    .map((r) => String(r))
    .map((r) => r.charAt(0).toUpperCase() + r.slice(1))
    .join(", ");
}

export function formatCnic(user) {
  const value = user?.cnic ?? user?.cnicNumber ?? "";
  const text = String(value || "").trim();
  return text || "—";
}

export function toUserErrorMessage(err, fallback) {
  return getApiErrorMessage(err, fallback);
}
