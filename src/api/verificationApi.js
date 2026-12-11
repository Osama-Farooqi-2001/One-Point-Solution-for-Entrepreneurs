import API from "./api";
import {
  isExcludedSuperAdminUser,
  mapVerificationItem,
  normalizeList,
} from "./apiUtils";
import { getApiErrorMessage } from "./authApi";
import {
  isEffectivelyRejected,
  isEffectivelyUnverified,
  isEffectivelyVerified,
  resolveVerificationStatus,
} from "../utils/verificationStatus";
import { resolveMediaUrl } from "../utils/profileUtils";

function enrichVerificationItem(dto) {
  const mapped = mapVerificationItem(dto);
  const status = resolveVerificationStatus(mapped);
  return {
    ...mapped,
    verificationStatus: status,
    status,
    isVerified: status === "Verified",
    isRejected: status === "Rejected",
    rejectionReason:
      mapped.rejectionReason ??
      mapped.rejectReason ??
      mapped.reason ??
      mapped.lastRejectionReason ??
      null,
  };
}

/** Drop Super Admin (isSuperAdmin = 1) from every verification list. */
function withoutSuperAdmins(list) {
  return (Array.isArray(list) ? list : []).filter(
    (item) => !isExcludedSuperAdminUser(item)
  );
}

export async function fetchPendingVerifications() {
  const response = await API.get("/admin/verifications/pending");
  return withoutSuperAdmins(normalizeList(response.data).map(enrichVerificationItem));
}

export async function fetchAllVerifications() {
  const response = await API.get("/admin/verifications/all");
  return withoutSuperAdmins(normalizeList(response.data).map(enrichVerificationItem));
}

export async function fetchNonVerifiedUsers() {
  const response = await API.get("/admin/verifications/non-verified");
  return withoutSuperAdmins(
    normalizeList(response.data)
      .map(enrichVerificationItem)
      .filter(isEffectivelyUnverified)
  );
}

export async function fetchRejectedVerifications() {
  try {
    const response = await API.get("/admin/verifications/rejected");
    return withoutSuperAdmins(
      normalizeList(response.data)
        .map(enrichVerificationItem)
        .filter(isEffectivelyRejected)
    );
  } catch (err) {
    if (err?.response?.status !== 404) throw err;
    const all = await fetchAllVerifications();
    return all.filter(isEffectivelyRejected);
  }
}

export async function fetchVerifiedVerifications() {
  try {
    const response = await API.get("/admin/verifications/verified");
    return withoutSuperAdmins(
      normalizeList(response.data)
        .map(enrichVerificationItem)
        .filter(isEffectivelyVerified)
    );
  } catch (err) {
    if (err?.response?.status !== 404) throw err;
    const all = await fetchAllVerifications();
    return all.filter(isEffectivelyVerified);
  }
}

export async function fetchVerificationDetail(userId) {
  const id = encodeURIComponent(userId);
  const attempts = [
    () => API.get(`/admin/verifications/${id}`),
    () => API.get(`/admin/verifications/user/${id}`),
  ];

  let lastError = null;
  for (const attempt of attempts) {
    try {
      const response = await attempt();
      return enrichVerificationItem(response.data);
    } catch (err) {
      lastError = err;
      if (err?.response?.status && err.response.status !== 404) {
        throw Object.assign(
          new Error(getApiErrorMessage(err, "Unable to load verification details.")),
          { status: err.response.status, response: err.response }
        );
      }
    }
  }
  throw Object.assign(
    new Error(getApiErrorMessage(lastError, "Unable to load verification details.")),
    { status: lastError?.response?.status }
  );
}

export async function fetchVerificationDocuments(userId, seedProfile = null) {
  const id = encodeURIComponent(userId);
  const collected = [];
  const seenUrls = new Set();

  const pushAll = (list) => {
    (Array.isArray(list) ? list : []).forEach((doc) => {
      if (!doc?.url) return;
      const key = String(doc.url).toLowerCase();
      if (seenUrls.has(key)) return;
      seenUrls.add(key);
      collected.push(doc);
    });
  };

  if (seedProfile) {
    pushAll(extractDocumentsFromDetail(seedProfile));
  }

  const attempts = [
    () => API.get(`/admin/verifications/${id}/documents`),
    () => API.get(`/admin/users/${id}/documents`),
    () => API.get(`/admin/users/${id}/profile/documents`),
    () => API.get(`/profiles/${id}/documents`),
  ];

  for (const attempt of attempts) {
    try {
      const response = await attempt();
      const payload = response.data?.documents ?? response.data?.Documents ?? response.data;
      const list = normalizeList(payload).map((doc, index) =>
        normalizeDocument(doc, index)
      );
      pushAll(list);
      pushAll(extractDocumentsFromDetail(response.data ?? {}));
      if (collected.length > 0) return collected;
    } catch (err) {
      if (err?.response?.status && err.response.status !== 404 && err.response.status !== 405) {
        throw Object.assign(
          new Error(getApiErrorMessage(err, "Unable to load documents.")),
          { status: err.response.status, response: err.response }
        );
      }
    }
  }

  // Fallback: verification detail may embed document URLs.
  try {
    const detail = await fetchVerificationDetail(userId);
    pushAll(extractDocumentsFromDetail(detail));
  } catch {
    /* ignore */
  }

  // Fallback: admin/user profile payload (CNIC front/back + NTN live here most often).
  const profileAttempts = [
    () => API.get(`/admin/users/${id}/profile`),
    () => API.get(`/admin/users/${id}`),
    () => API.get(`/profiles/${id}`),
  ];
  for (const attempt of profileAttempts) {
    try {
      const response = await attempt();
      const profile = response.data?.profile ?? response.data?.Profile ?? response.data;
      pushAll(extractDocumentsFromDetail(profile));
      if (collected.length > 0) break;
    } catch (err) {
      const status = err?.response?.status;
      if (status && status !== 404 && status !== 405) break;
    }
  }

  return collected;
}

function normalizeDocument(doc, index = 0) {
  if (typeof doc === "string") {
    return {
      id: `doc-${index}`,
      name: `Document ${index + 1}`,
      type: "document",
      url: resolveMediaUrl(doc),
    };
  }
  const url =
    resolveMediaUrl(
      doc.url ??
        doc.Url ??
        doc.documentUrl ??
        doc.DocumentUrl ??
        doc.fileUrl ??
        doc.FileUrl ??
        doc.path ??
        doc.Path ??
        doc.cnicDocumentUrl ??
        doc.CnicDocumentUrl
    ) || null;

  const typeRaw = doc.documentType ?? doc.DocumentType ?? doc.type ?? doc.Type ?? "document";
  const type = String(typeRaw).trim() || "document";

  return {
    id: doc.id ?? doc.documentId ?? doc.DocumentId ?? `${type}-${index}`,
    name:
      doc.name ??
      doc.fileName ??
      doc.FileName ??
      friendlyDocumentName(type) ??
      `Document ${index + 1}`,
    type,
    url,
    uploadedAt: doc.uploadedAt ?? doc.createdAt ?? doc.CreatedAt ?? null,
  };
}

function friendlyDocumentName(type) {
  const key = String(type || "")
    .toLowerCase()
    .replace(/[\s_]+/g, "-");
  if (key.includes("cnic-front") || key === "cnicfront" || key === "front") {
    return "CNIC Front";
  }
  if (key.includes("cnic-back") || key === "cnicback" || key === "back") {
    return "CNIC Back";
  }
  if (key.includes("cnic")) return "CNIC";
  if (key.includes("ntn")) return "NTN Document";
  if (key.includes("profile") || key.includes("avatar") || key.includes("photo")) {
    return "Profile Picture";
  }
  return null;
}

function extractDocumentsFromDetail(detail = {}) {
  if (!detail || typeof detail !== "object") return [];

  const docs = [];
  const lists = [
    detail.documents,
    detail.Documents,
    detail.identityDocuments,
    detail.IdentityDocuments,
    detail.files,
    detail.Files,
  ];
  lists.forEach((list) => {
    if (Array.isArray(list)) {
      list.forEach((d, i) => docs.push(normalizeDocument(d, docs.length + i)));
    }
  });

  const singles = [
    {
      name: "CNIC Front",
      documentType: "cnic-front",
      url:
        detail.cnicFrontUrl ??
        detail.CnicFrontUrl ??
        detail.cnicFrontDocumentUrl ??
        detail.CnicFrontDocumentUrl ??
        detail.cnicFront ??
        detail.CnicFront,
    },
    {
      name: "CNIC Back",
      documentType: "cnic-back",
      url:
        detail.cnicBackUrl ??
        detail.CnicBackUrl ??
        detail.cnicBackDocumentUrl ??
        detail.CnicBackDocumentUrl ??
        detail.cnicBack ??
        detail.CnicBack,
    },
    {
      name: "CNIC",
      documentType: "cnic",
      url: detail.cnicDocumentUrl ?? detail.CnicDocumentUrl,
    },
    {
      name: "NTN Document",
      documentType: "ntn",
      url:
        detail.ntnDocumentUrl ??
        detail.NtnDocumentUrl ??
        detail.ntnUrl ??
        detail.NtnUrl ??
        detail.ntnDocument ??
        detail.NtnDocument,
    },
    {
      name: "Profile Picture",
      documentType: "profilePicture",
      url:
        detail.profileImageUrl ??
        detail.ProfileImageUrl ??
        detail.avatarUrl ??
        detail.AvatarUrl ??
        detail.profilePictureUrl ??
        detail.ProfilePictureUrl,
    },
  ];

  singles.forEach((item) => {
    const url = resolveMediaUrl(item.url);
    if (!url) return;
    // Skip bare boolean flags accidentally stored in URL fields.
    if (url === "true" || url === "false") return;
    docs.push(normalizeDocument({ ...item, url }, docs.length));
  });

  return docs.filter((d) => d.url);
}

export async function fetchRejectionHistory(userId) {
  const id = encodeURIComponent(userId);
  try {
    const response = await API.get(`/admin/verifications/${id}/rejection-history`);
    return normalizeList(response.data).map(normalizeRejectionEntry);
  } catch (err) {
    if (err?.response?.status && err.response.status !== 404) {
      throw Object.assign(
        new Error(getApiErrorMessage(err, "Unable to load rejection history.")),
        { status: err.response.status, response: err.response }
      );
    }
    try {
      const detail = await fetchVerificationDetail(userId);
      const history =
        detail.rejectionHistory ??
        detail.rejections ??
        detail.RejectionHistory ??
        [];
      if (Array.isArray(history) && history.length > 0) {
        return history.map(normalizeRejectionEntry);
      }
      if (detail.rejectionReason) {
        return [
          normalizeRejectionEntry({
            reason: detail.rejectionReason,
            rejectedAt: detail.rejectedAt ?? detail.reviewedAt,
            rejectedBy: detail.rejectedBy ?? detail.reviewedBy,
          }),
        ];
      }
    } catch {
      /* ignore */
    }
    return [];
  }
}

function normalizeRejectionEntry(entry = {}, index = 0) {
  return {
    id: entry.id ?? entry.rejectionId ?? `rejection-${index}`,
    reason: entry.reason ?? entry.rejectionReason ?? entry.notes ?? "—",
    rejectedAt: entry.rejectedAt ?? entry.createdAt ?? entry.date ?? null,
    rejectedBy:
      entry.rejectedBy ??
      entry.rejectedByName ??
      entry.adminName ??
      entry.reviewedBy ??
      "Admin",
    documentReference:
      entry.documentReference ??
      entry.documentId ??
      entry.submissionId ??
      entry.relatedDocument ??
      null,
  };
}

export async function approveVerification(userId, notes = "") {
  try {
    const response = await API.post("/admin/verifications/approve", {
      userId,
      notes: notes || undefined,
    });
    return response.data;
  } catch (err) {
    throw Object.assign(
      new Error(getApiErrorMessage(err, "Approval failed.")),
      { status: err?.response?.status, response: err?.response }
    );
  }
}

export async function rejectVerification(userId, reason = "") {
  const trimmed = String(reason || "").trim();
  if (!trimmed) {
    const error = new Error("A rejection reason is required.");
    error.status = 400;
    throw error;
  }
  try {
    const response = await API.post("/admin/verifications/reject", {
      userId,
      reason: trimmed,
    });
    return response.data;
  } catch (err) {
    throw Object.assign(
      new Error(getApiErrorMessage(err, "Rejection failed.")),
      { status: err?.response?.status, response: err?.response }
    );
  }
}
