import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import AppIcon from "../../../src/components/ui/AppIcon";

/**
 * Platform caution dialog used before risky interactions.
 * - unverified: soft warning — Cancel / Send anyway
 * - connectionRequired: hard stop — Cancel / Connect first (optional onConnect)
 */
export default function ConnectWarningDialog({
  open,
  targetName,
  onCancel,
  onContinue,
  onConnect,
  submitting = false,
  /** "unverified" | "connectionRequired" */
  variant = "unverified",
}) {
  const isConnectionGate = variant === "connectionRequired";
  const name = targetName || (isConnectionGate ? "this mentor" : "This user");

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

  const title = isConnectionGate
    ? "Connection required"
    : "This user is not verified";

  const primaryLabel = isConnectionGate
    ? "Connect first"
    : submitting
      ? "Sending…"
      : "Send anyway";

  const handlePrimary = () => {
    if (isConnectionGate) {
      onConnect?.() ?? onCancel?.();
      return;
    }
    onContinue?.();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[2px]"
      role="presentation"
      onClick={(e) => {
        e.stopPropagation();
        if (!submitting) onCancel?.();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="platform-caution-title"
        aria-describedby="platform-caution-desc"
        className="w-full max-w-[26rem] overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_24px_64px_rgba(15,23,42,0.28)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`relative px-6 pb-5 pt-6 ${
            isConnectionGate
              ? "bg-gradient-to-br from-sky-50 via-white to-slate-50"
              : "bg-gradient-to-br from-amber-50 via-orange-50/40 to-white"
          }`}
        >
          <div
            className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl ${
              isConnectionGate
                ? "bg-[#0a66c2]/10 text-[#0a66c2] ring-1 ring-[#0a66c2]/20"
                : "bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/25"
            }`}
          >
            <AppIcon
              name={isConnectionGate ? "user-plus" : "alert-triangle"}
              size="md"
            />
          </div>
          <p
            className={`text-[11px] font-bold uppercase tracking-[0.16em] ${
              isConnectionGate ? "text-[#0a66c2]" : "text-amber-800"
            }`}
          >
            {isConnectionGate ? "Platform notice" : "Caution"}
          </p>
          <h2
            id="platform-caution-title"
            className="mt-1.5 text-xl font-bold tracking-tight text-slate-900"
          >
            {title}
          </h2>
        </div>

        <div id="platform-caution-desc" className="space-y-3 px-6 py-5">
          {isConnectionGate ? (
            <>
              <p className="text-sm leading-relaxed text-slate-700">
                Please establish a connection with{" "}
                <span className="font-semibold text-slate-900">{name}</span>{" "}
                first, then book sessions.
              </p>
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-3 text-sm leading-relaxed text-sky-950">
                1-on-1 mentor bookings are only available after an accepted
                connection on Upstart.
              </div>
            </>
          ) : (
            <>
              <p className="text-sm leading-relaxed text-slate-700">
                <span className="font-semibold text-slate-900">{name}</span>{" "}
                has not been verified by Upstart.
              </p>
              <p className="text-sm leading-relaxed text-slate-600">
                We discourage connecting with unverified users or providers.
                Proceed only if you understand the risks.
              </p>
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm leading-relaxed text-amber-950">
                Upstart is not responsible for scams, fraud, harassment, or
                other issues that may arise if you continue.
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePrimary}
            disabled={submitting}
            className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition disabled:opacity-50 ${
              isConnectionGate
                ? "bg-[#0a66c2] hover:bg-[#004182]"
                : "bg-amber-600 hover:bg-amber-500"
            }`}
          >
            {primaryLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
