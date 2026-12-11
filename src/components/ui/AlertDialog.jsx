import React, { useEffect } from "react";
import { CheckCircle2, Info, AlertTriangle, XCircle } from "lucide-react";

const TONE_ICON = {
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
  danger: XCircle,
  default: Info,
};

/**
 * Controlled alert dialog (shadcn-style).
 * Use for success confirmations and yes/no actions — keep copy short.
 */
export function AlertDialog({ open, onOpenChange, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onOpenChange?.(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/45 p-4"
      role="presentation"
      onClick={() => onOpenChange?.(false)}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        className="w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export function AlertDialogContent({ className = "", children, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-xl ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function AlertDialogHeader({ className = "", children, ...props }) {
  return (
    <div className={`flex flex-col gap-2 text-left ${className}`} {...props}>
      {children}
    </div>
  );
}

export function AlertDialogTitle({ className = "", tone = "default", children, ...props }) {
  const Icon = TONE_ICON[tone] || TONE_ICON.default;
  const iconTone =
    tone === "success"
      ? "text-emerald-600"
      : tone === "danger"
        ? "text-red-600"
        : tone === "warning"
          ? "text-amber-600"
          : "text-slate-500";

  return (
    <h2
      className={`flex items-center gap-2 text-lg font-semibold text-slate-900 ${className}`}
      {...props}
    >
      <Icon className={`h-5 w-5 shrink-0 ${iconTone}`} aria-hidden="true" />
      <span>{children}</span>
    </h2>
  );
}

export function AlertDialogDescription({ className = "", children, ...props }) {
  return (
    <p className={`text-sm text-slate-600 ${className}`} {...props}>
      {children}
    </p>
  );
}

export function AlertDialogFooter({ className = "", children, ...props }) {
  return (
    <div
      className={`mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function AlertDialogCancel({ className = "", children = "Cancel", ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function AlertDialogAction({
  className = "",
  tone = "default",
  children = "Continue",
  ...props
}) {
  const toneClass =
    tone === "danger"
      ? "bg-red-600 hover:bg-red-500"
      : tone === "success"
        ? "bg-emerald-600 hover:bg-emerald-500"
        : "bg-slate-900 hover:bg-slate-800";

  return (
    <button
      type="button"
      className={`inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold text-white disabled:opacity-50 ${toneClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export default AlertDialog;
