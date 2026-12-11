import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { INTRO_MESSAGE_MAX_LENGTH } from "../../../src/utils/connectionRules";

/**
 * Optional introduction before sending a connection request.
 * Not a chat feature — one-time message only.
 */
export default function ConnectIntroDialog({
  open,
  targetName,
  onCancel,
  onSend,
  submitting = false,
}) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setMessage("");
    setError("");
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !submitting) onCancel?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, submitting, onCancel]);

  if (!open || typeof document === "undefined") return null;

  const handleSend = () => {
    if (message.length > INTRO_MESSAGE_MAX_LENGTH) {
      setError(`Introduction must be ${INTRO_MESSAGE_MAX_LENGTH} characters or fewer.`);
      return;
    }
    onSend?.(message.trim());
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={(e) => {
        e.stopPropagation();
        if (!submitting) onCancel?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="connect-intro-title"
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Connection request
            </p>
            <h2 id="connect-intro-title" className="mt-1 text-lg font-bold text-slate-900">
              Add a short introduction (optional)
            </h2>
            {targetName && (
              <p className="mt-1 text-sm text-slate-500">To {targetName}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="h-8 w-8 rounded-full text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3 px-6 py-5">
          <textarea
            rows={4}
            value={message}
            maxLength={INTRO_MESSAGE_MAX_LENGTH}
            onChange={(e) => {
              setMessage(e.target.value);
              setError("");
            }}
            placeholder="Hi — I'd like to connect about…"
            disabled={submitting}
            autoFocus
            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          />
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-400">Optional — you can leave this blank.</p>
            <p className="text-xs text-slate-400">
              {message.length}/{INTRO_MESSAGE_MAX_LENGTH}
            </p>
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={submitting}
            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {submitting ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
