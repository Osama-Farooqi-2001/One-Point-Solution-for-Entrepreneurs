import API from "./api";
import {
  isExcludedSuperAdminUser,
  mapAdminUser,
  normalizeList,
  roleToApiRole,
} from "./apiUtils";
import { getApiErrorMessage } from "./authApi";

function buildUserQueryParams({ search = "", role = "", status = "" } = {}) {
  const params = {};
  const q = String(search || "").trim();
  if (q) {
    params.search = q;
    params.q = q;
  }
  const roleValue = String(role || "").trim();
  if (roleValue && roleValue.toLowerCase() !== "all") {
    params.role = roleToApiRole(roleValue);
  }
  const statusValue = String(status || "").trim().toLowerCase();
  if (statusValue && statusValue !== "all") {
    params.status = statusValue;
    params.verificationStatus = statusValue;
  }
  return params;
}

/**
 * Authoritative admin user list.
 * Super Admin (isSuperAdmin = 1) is never returned to the UI.
 */
export async function fetchAdminUsers(params = {}) {
  const response = await API.get("/admin/users", {
    params: buildUserQueryParams(params),
  });
  return normalizeList(response.data)
    .map(mapAdminUser)
    .filter((user) => !isExcludedSuperAdminUser(user));
}

/**
 * Admin creates a user. Backend generates temp password and emails it.
 * Do not send passwords from the UI.
 */
export async function createAdminUser(payload) {
  const body = {
    firstName: payload.firstName?.trim(),
    middleName: payload.middleName?.trim() || null,
    lastName: payload.lastName?.trim(),
    email: payload.email?.trim(),
    role: payload.role,
  };

  if (payload.username?.trim()) {
    body.username = payload.username.trim();
  }

  try {
    const response = await API.post("/admin/users", body);
    return response.data;
  } catch (err) {
    const message = getApiErrorMessage(err, "Unable to create user.");
    const error = new Error(message);
    error.status = err?.response?.status;
    error.response = err?.response;
    throw error;
  }
}

/**
 * Update Active/Inactive. Backend is authoritative for login access.
 */
export async function updateAdminUserActive(userId, isActive) {
  const body = { isActive: Boolean(isActive), active: Boolean(isActive) };
  const id = encodeURIComponent(userId);

  const attempts = [
    () => API.patch(`/admin/users/${id}/active`, body),
    () => API.put(`/admin/users/${id}/active`, body),
    () => API.patch(`/admin/users/${id}`, body),
    () => API.put(`/admin/users/${id}/status`, body),
  ];

  let lastError = null;
  for (const attempt of attempts) {
    try {
      const response = await attempt();
      return response.data;
    } catch (err) {
      lastError = err;
      const status = err?.response?.status;
      if (status && status !== 404 && status !== 405) {
        const message = getApiErrorMessage(err, "Failed to update user status.");
        const error = new Error(message);
        error.status = status;
        error.response = err?.response;
        throw error;
      }
    }
  }

  const message = getApiErrorMessage(lastError, "Failed to update user status.");
  const error = new Error(message);
  error.status = lastError?.response?.status;
  error.response = lastError?.response;
  throw error;
}

function filenameFromDisposition(header, fallback) {
  if (!header) return fallback;
  const utfMatch = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (utfMatch?.[1]) {
    try {
      return decodeURIComponent(utfMatch[1]);
    } catch {
      return utfMatch[1];
    }
  }
  const plainMatch = /filename="?([^"]+)"?/i.exec(header);
  return plainMatch?.[1] || fallback;
}

/**
 * Download Excel from backend for the current filter/search.
 */
export async function exportAdminUsersExcel(params = {}) {
  const query = buildUserQueryParams(params);
  const attempts = [
    () =>
      API.get("/admin/users/export", {
        params: query,
        responseType: "blob",
      }),
    () =>
      API.get("/admin/users/export-excel", {
        params: query,
        responseType: "blob",
      }),
    () =>
      API.post("/admin/users/export", query, {
        responseType: "blob",
      }),
  ];

  let lastError = null;
  for (const attempt of attempts) {
    try {
      const response = await attempt();
      const contentType = String(response.headers?.["content-type"] || "");
      if (contentType.includes("application/json")) {
        const text = await response.data.text?.();
        let message = "Unable to export users.";
        try {
          const parsed = JSON.parse(text || "{}");
          message = parsed.message || parsed.title || message;
        } catch {
          /* ignore */
        }
        throw Object.assign(new Error(message), { status: response.status });
      }

      const filename = filenameFromDisposition(
        response.headers?.["content-disposition"],
        "Users_Report.xlsx"
      );

      const blob =
        response.data instanceof Blob
          ? response.data
          : new Blob([response.data], {
              type:
                contentType ||
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename.endsWith(".xlsx") || filename.endsWith(".xls")
        ? filename
        : "Users_Report.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      return { filename: link.download };
    } catch (err) {
      lastError = err;
      const status = err?.response?.status || err?.status;
      if (status && status !== 404 && status !== 405) {
        const message = getApiErrorMessage(err, "Unable to export users.");
        const error = new Error(message);
        error.status = status;
        error.response = err?.response;
        throw error;
      }
    }
  }

  const message = getApiErrorMessage(lastError, "Unable to export users.");
  const error = new Error(message);
  error.status = lastError?.response?.status;
  error.response = lastError?.response;
  throw error;
}

export async function fetchUserReport(fromDate, toDate) {
  const response = await API.get("/admin/reports/users", {
    params: { fromDate, toDate },
  });
  return response.data;
}

export async function fetchBookingReport(fromDate, toDate) {
  const response = await API.get("/admin/reports/bookings", {
    params: { fromDate, toDate },
  });
  return response.data;
}
