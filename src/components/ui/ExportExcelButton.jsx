import React from "react";
import AppIcon from "./AppIcon";

/**
 * Standardized Export to Excel control for data grids.
 */
export default function ExportExcelButton({ onClick, disabled = false, label = "Export to Excel" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 shadow-sm transition hover:bg-emerald-100 hover:border-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <AppIcon name="file-text" size="sm" className="text-emerald-700" />
      {label}
    </button>
  );
}
