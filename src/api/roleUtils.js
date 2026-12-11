/** Normalize ASP.NET role payloads (strings or objects) into { id, name }. */
export function normalizeRoles(data) {
  const rawList = Array.isArray(data)
    ? data
    : data?.data ?? data?.roles ?? data?.value ?? data?.$values ?? [];

  if (!Array.isArray(rawList)) return [];

  return dedupeRoles(
    rawList
      .map((role, index) => {
        if (typeof role === "string") {
          return { id: `role-${index}`, name: role.trim() };
        }

        const name =
          role?.name ??
          role?.roleName ??
          role?.RoleName ??
          role?.title ??
          "";

        const id = role?.id ?? role?.roleId ?? role?.Id ?? `role-${index}`;

        return { id, name: String(name).replace(/"/g, "").trim() };
      })
      .filter((role) => role.name.length > 0)
  );
}

/** True when role name starts with an uppercase letter (e.g. Entrepreneur, not entrepreneur). */
function hasUppercaseStart(name) {
  const trimmed = String(name ?? "").trim();
  if (!trimmed) return false;
  const first = trimmed[0];
  return first === first.toUpperCase() && first !== first.toLowerCase();
}

/** Remove duplicate roles by name (case-insensitive), keeping the best-cased version. */
export function dedupeRoles(roles) {
  const byKey = new Map();

  for (const role of roles) {
    const key = role.name.trim().toLowerCase();
    if (!key) continue;

    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, role);
      continue;
    }

    if (hasUppercaseStart(role.name) && !hasUppercaseStart(existing.name)) {
      byKey.set(key, role);
    }
  }

  return Array.from(byKey.values());
}

/** Roles shown on signup — exclude admin; accept any casing from the API. */
export function getSignupRoles(roles) {
  return dedupeRoles(
    normalizeRoles(roles).filter(
      (role) => role.name.toLowerCase() !== "admin"
    )
  );
}
