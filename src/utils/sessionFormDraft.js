/**
 * Persist form field drafts in sessionStorage so a page reload keeps typed values.
 * Scoped per key (include userId/role in the key from the caller).
 */

function canUseSessionStorage() {
  try {
    if (typeof window === "undefined" || !window.sessionStorage) return false;
    const probe = "__upstart_draft_probe__";
    window.sessionStorage.setItem(probe, "1");
    window.sessionStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export function readSessionFormDraft(storageKey) {
  if (!storageKey || !canUseSessionStorage()) return null;
  try {
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const fields = parsed.fields;
    if (!fields || typeof fields !== "object" || Array.isArray(fields)) return null;
    return {
      fields,
      meta: parsed.meta && typeof parsed.meta === "object" ? parsed.meta : {},
      savedAt: Number(parsed.savedAt) || 0,
    };
  } catch {
    return null;
  }
}

export function writeSessionFormDraft(storageKey, fields, meta = {}) {
  if (!storageKey || !canUseSessionStorage()) return;
  try {
    const safeFields = {};
    Object.entries(fields || {}).forEach(([key, value]) => {
      if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
        safeFields[key] = value;
      } else if (value == null) {
        safeFields[key] = "";
      } else {
        safeFields[key] = String(value);
      }
    });
    window.sessionStorage.setItem(
      storageKey,
      JSON.stringify({
        fields: safeFields,
        meta: meta && typeof meta === "object" ? meta : {},
        savedAt: Date.now(),
      })
    );
  } catch {
    // Quota / private mode — ignore.
  }
}

export function clearSessionFormDraft(storageKey) {
  if (!storageKey || !canUseSessionStorage()) return;
  try {
    window.sessionStorage.removeItem(storageKey);
  } catch {
    // ignore
  }
}

/** Merge draft fields over a base form; empty draft values do not wipe non-empty base. */
export function mergeFormWithDraft(baseForm, draftFields) {
  if (!draftFields || typeof draftFields !== "object") return { ...baseForm };
  const next = { ...baseForm };
  Object.keys(baseForm || {}).forEach((key) => {
    if (!Object.prototype.hasOwnProperty.call(draftFields, key)) return;
    const drafted = draftFields[key];
    if (drafted === undefined || drafted === null) return;
    const draftedText = String(drafted);
    const baseText = String(baseForm[key] ?? "").trim();
    // Never let a blank draft erase server-hydrated values (common after reload).
    if (!draftedText.trim() && baseText) return;
    next[key] = draftedText;
  });
  return next;
}

export function buildProfileFormDraftKey(userId, role, surface = "documents") {
  const uid = String(userId || "anon").trim() || "anon";
  const r = String(role || "user").trim().toLowerCase() || "user";
  const s = String(surface || "documents").trim().toLowerCase() || "documents";
  return `upstart:profile-form-draft:${uid}:${r}:${s}`;
}
