import React from "react";
import {
  isLowStock,
  isOutOfStock,
  stockLabel,
} from "../../../src/api/marketplaceApi";
import AppIcon from "../../../src/components/ui/AppIcon";

/**
 * Stock badge: In Stock / Low Stock / Out of Stock.
 * Pass `hideInStock` to only render warnings (low / out).
 */
export default function LowStockBadge({
  product,
  className = "",
  hideInStock = false,
}) {
  const out = isOutOfStock(product);
  const low = !out && isLowStock(product);
  if (!out && !low && hideInStock) return null;

  const label = stockLabel(product);

  const tone = out
    ? "border-red-200 bg-red-600 text-white"
    : low
      ? "border-amber-300 bg-gradient-to-r from-red-600 to-amber-500 text-white"
      : "border-emerald-200 bg-emerald-50 text-emerald-800";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide shadow-sm ${tone} ${className}`}
      title={out ? "Currently unavailable" : label}
    >
      {(out || low) && <AppIcon name="alert-triangle" size="sm" className="!h-3 !w-3" />}
      {label}
    </span>
  );
}
