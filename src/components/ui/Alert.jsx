import React from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";

const VARIANTS = {
  default: {
    wrap: "border-slate-200 bg-slate-50 text-slate-900",
    icon: "text-slate-500",
    Icon: Info,
  },
  success: {
    wrap: "border-emerald-200 bg-emerald-50 text-emerald-950",
    icon: "text-emerald-600",
    Icon: CheckCircle2,
  },
  info: {
    wrap: "border-blue-200 bg-blue-50 text-blue-950",
    icon: "text-blue-600",
    Icon: Info,
  },
  warning: {
    wrap: "border-amber-200 bg-amber-50 text-amber-950",
    icon: "text-amber-600",
    Icon: AlertTriangle,
  },
  error: {
    wrap: "border-red-200 bg-red-50 text-red-950",
    icon: "text-red-600",
    Icon: XCircle,
  },
};

export function Alert({
  variant = "default",
  className = "",
  children,
  icon,
  ...props
}) {
  const tone = VARIANTS[variant] || VARIANTS.default;
  const Icon = tone.Icon;

  return (
    <div
      role="alert"
      className={`relative grid w-full grid-cols-[auto_1fr] items-start gap-x-3 gap-y-0.5 rounded-xl border px-4 py-3 text-sm ${tone.wrap} ${className}`}
      {...props}
    >
      <span className={`mt-0.5 ${tone.icon}`} aria-hidden="true">
        {icon ?? <Icon className="h-4 w-4" strokeWidth={2} />}
      </span>
      <div className="min-w-0 col-start-2 grid gap-0.5">{children}</div>
    </div>
  );
}

export function AlertTitle({ className = "", children, ...props }) {
  return (
    <h5
      className={`font-semibold leading-none tracking-tight ${className}`}
      {...props}
    >
      {children}
    </h5>
  );
}

export function AlertDescription({ className = "", children, ...props }) {
  return (
    <div className={`text-sm opacity-90 ${className}`} {...props}>
      {children}
    </div>
  );
}

export default Alert;
