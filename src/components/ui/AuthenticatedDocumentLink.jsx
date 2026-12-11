import React, { useState } from "react";
import {
  openAuthenticatedDocument,
  shouldUseAuthenticatedOpen,
} from "../../utils/documentAccess";
import { resolveMediaUrl } from "../../utils/profileUtils";

/**
 * Opens protected API document routes with Bearer auth (blob tab).
 * Public media URLs open normally.
 */
export default function AuthenticatedDocumentLink({
  href,
  children,
  className = "",
  label,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const resolved = resolveMediaUrl(href) || href;

  if (!resolved) return null;

  const handleClick = async (e) => {
    if (!shouldUseAuthenticatedOpen(resolved)) return;
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await openAuthenticatedDocument(resolved);
    } catch (err) {
      setError(err?.message || "Unable to open document.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <a
        href={resolved}
        target="_blank"
        rel="noreferrer"
        onClick={handleClick}
        className={className}
        aria-busy={busy}
      >
        {busy ? "Opening…" : children || label || "View"}
      </a>
      {error ? <span className="text-xs text-red-600">{error}</span> : null}
    </span>
  );
}
