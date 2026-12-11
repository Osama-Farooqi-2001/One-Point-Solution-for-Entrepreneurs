import React, { useEffect, useState } from "react";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import { fetchVerificationDocuments } from "../../../src/api/verificationApi";
import { getApiErrorMessage } from "../../../src/api/authApi";
import AuthenticatedDocumentLink from "../../../src/components/ui/AuthenticatedDocumentLink";
import {
  buildDocumentViewUrl,
  getAdminDocumentApiPath,
  getMyDocumentApiPath,
  shouldUseAuthenticatedOpen,
} from "../../../src/utils/documentAccess";
import { resolveMediaUrl } from "../../../src/utils/profileUtils";

function isPdfUrl(url = "") {
  return (
    /\.pdf($|\?)/i.test(String(url)) ||
    String(url).toLowerCase().includes("application/pdf") ||
    /\/documents\/(cnic-front|cnic-back|ntn)/i.test(String(url))
  );
}

function isPublicImageUrl(url = "") {
  if (shouldUseAuthenticatedOpen(url)) return false;
  return /\.(png|jpe?g|webp|gif|bmp)($|\?)/i.test(String(url));
}

function withCanonicalDocumentUrls(docs, userId, seedProfile = null) {
  const list = Array.isArray(docs) ? [...docs] : [];
  const byType = new Set(
    list.map((d) => String(d.type || d.name || "").toLowerCase())
  );

  const ensure = (type, name, present) => {
    if (!present) return;
    const already = [...byType].some(
      (t) => t.includes(type.replace("cnic-", "")) || t.includes(type)
    );
    if (already) return;
    const path = userId
      ? getAdminDocumentApiPath(userId, type)
      : getMyDocumentApiPath(type);
    if (!path) return;
    list.push({
      id: `canonical-${type}`,
      name,
      type,
      url: resolveMediaUrl(`/api${path}`),
    });
    byType.add(type);
  };

  const seed = seedProfile || {};
  ensure(
    "cnic-front",
    "CNIC Front",
    Boolean(
      seed.cnicFrontUrl ||
        seed.hasCnicFrontUploaded ||
        seed.hasCnicFront ||
        seed.CnicFrontUrl
    )
  );
  ensure(
    "cnic-back",
    "CNIC Back",
    Boolean(
      seed.cnicBackUrl ||
        seed.hasCnicBackUploaded ||
        seed.hasCnicBack ||
        seed.CnicBackUrl
    )
  );
  ensure(
    "ntn",
    "NTN Document",
    Boolean(seed.ntnDocumentUrl || seed.hasNtnDocument || seed.NtnDocumentUrl)
  );

  return list.map((doc) => ({
    ...doc,
    url:
      resolveMediaUrl(doc.url) ||
      buildDocumentViewUrl(doc.type, { userId, fallbackUrl: doc.url }),
  }));
}

/**
 * Admin-only modal: shows uploaded CNIC / NTN / profile media for a user.
 */
export default function VerificationDocumentsModal({
  userId,
  userLabel,
  seedProfile = null,
  onClose,
}) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;
    setLoading(true);
    setError("");
    fetchVerificationDocuments(userId, seedProfile)
      .then((list) => {
        if (cancelled) return;
        setDocs(withCanonicalDocumentUrls(list, userId, seedProfile));
      })
      .catch((err) => {
        if (!cancelled) {
          setDocs(withCanonicalDocumentUrls([], userId, seedProfile));
          const status = err?.status || err?.response?.status;
          if (status === 401 || status === 403) {
            setError("You are not authorized to view these documents.");
          } else {
            setError(getApiErrorMessage(err, "Unable to load documents."));
          }
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, seedProfile]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Verification documents</h2>
            {userLabel && <p className="mt-1 text-sm text-slate-500">{userLabel}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {loading ? (
            <LoadingInline label="Loading documents…" size="sm" />
          ) : error && docs.length === 0 ? (
            <p className="text-sm text-red-600">{error}</p>
          ) : docs.length === 0 ? (
            <p className="text-sm text-slate-500">
              No documents available for this user. CNIC / NTN files appear here after the user
              uploads them on Complete Profile.
            </p>
          ) : (
            <ul className="space-y-3">
              {docs.map((doc) => (
                <li key={doc.id} className="rounded-xl border border-slate-200 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{doc.name}</p>
                      <p className="text-xs capitalize text-slate-500">{doc.type}</p>
                    </div>
                    {doc.url ? (
                      <AuthenticatedDocumentLink
                        href={doc.url}
                        className="shrink-0 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                      >
                        {isPdfUrl(doc.url) ? "Open PDF" : "View"}
                      </AuthenticatedDocumentLink>
                    ) : (
                      <span className="text-xs text-slate-400">Unavailable</span>
                    )}
                  </div>

                  {doc.url && isPublicImageUrl(doc.url) && (
                    <div className="mt-3 overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
                      <img
                        src={doc.url}
                        alt={doc.name}
                        className="max-h-48 w-full object-contain"
                      />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
