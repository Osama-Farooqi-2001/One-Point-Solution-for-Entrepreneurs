function normalizeRole(role = "") {
  const value = String(role ?? "").replace(/"/g, "").trim().toLowerCase();
  if (value === "entrepreneure") return "entrepreneur";
  if (value === "markerting") return "marketing";
  if (value === "courior") return "courier";
  return value;
}

export function getDashboardByRole(role = "", isSuperAdmin = false) {
  const normalized = normalizeRole(role);

  if (isSuperAdmin || normalized === "admin") return "/dashboard/admin";

  switch (normalized) {
    case "entrepreneur": return "/dashboard/entrepreneur";
    case "mentor": return "/dashboard/mentor";
    case "vendor": return "/dashboard/vendor";
    case "marketing": return "/dashboard/marketing";
    case "courier": return "/dashboard/courier";
    case "user": return "/dashboard/entrepreneur";
    // Never return /login here — that creates auth redirect loops.
    default: return "/dashboard";
  }
}

export function normalizeDashboardRole(role = "") {
  return normalizeRole(role);
}

/** Display label for UI (e.g. admin → Admin). */
export function formatDashboardRoleLabel(role = "") {
  const normalized = normalizeRole(role);
  if (!normalized) return "User";

  const labels = {
    admin: "Admin",
    entrepreneur: "Entrepreneur",
    mentor: "Mentor",
    vendor: "Vendor",
    marketing: "Marketing",
    courier: "Courier",
    user: "User",
  };

  return labels[normalized] ?? normalized.charAt(0).toUpperCase() + normalized.slice(1);
}
