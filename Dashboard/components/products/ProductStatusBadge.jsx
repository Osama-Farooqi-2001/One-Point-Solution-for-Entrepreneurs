import React from "react";

/** Derive a display status (label + tone) from a mapped marketplace item. */
export function productStatusInfo(product) {
  const status = String(product?.status || "").toLowerCase();
  const approval = String(product?.approvalStatus || "").toLowerCase();
  const combined = `${status} ${approval}`;

  if (combined.includes("reject")) {
    return { key: "rejected", label: "Rejected", className: "bg-red-50 text-red-700 border-red-200" };
  }
  if (combined.includes("draft")) {
    return { key: "draft", label: "Draft", className: "bg-slate-100 text-slate-700 border-slate-200" };
  }
  if (product?.isActive === false || combined.includes("inactive") || combined.includes("archived")) {
    return {
      key: "inactive",
      label: "Inactive",
      className: "bg-slate-100 text-slate-600 border-slate-200",
    };
  }
  return {
    key: "active",
    label: "Active",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  };
}

export default function ProductStatusBadge({ product, className = "" }) {
  const info = productStatusInfo(product);
  return (
    <span
      className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${info.className} ${className}`}
    >
      {info.label}
    </span>
  );
}
