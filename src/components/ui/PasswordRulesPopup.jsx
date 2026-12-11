import React, { useEffect, useId, useRef } from "react";
import AppIcon from "./AppIcon";
import { PASSWORD_RULES } from "../../utils/passwordValidation";

/**
 * Shared password-requirements popup used by Signup and Setup New Password.
 * Does not display or receive the password value.
 */
export default function PasswordRulesPopup({ open, onClose }) {
  const titleId = useId();
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Focus close control for accessibility
    dialogRef.current?.querySelector("[data-close]")?.focus();

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Close password requirements"
        className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">
              Security
            </p>
            <h2
              id={titleId}
              className="mt-1 text-left text-lg font-semibold tracking-tight text-slate-900"
            >
              Password Requirements
            </h2>
          </div>
          <button
            type="button"
            data-close
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <AppIcon name="x" size="sm" />
          </button>
        </div>

        <ul className="space-y-2 text-left text-sm text-slate-700">
          {PASSWORD_RULES.map((rule) => (
            <li key={rule.id} className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" aria-hidden="true" />
              <span>{rule.label}</span>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-left text-xs text-slate-500">
          Use a strong password that meets every requirement above.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
        >
          Got it
        </button>
      </div>
    </div>
  );
}

/** Info (i) control that opens PasswordRulesPopup. */
export function PasswordRulesInfoButton({ onOpen, className = "" }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onOpen?.();
      }}
      onFocus={onOpen}
      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-[11px] font-bold text-slate-600 transition hover:border-blue-400 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${className}`}
      aria-label="Password requirements"
      title="Password requirements"
    >
      i
    </button>
  );
}