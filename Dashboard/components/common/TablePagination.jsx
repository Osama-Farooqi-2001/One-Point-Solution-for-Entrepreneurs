import React, { useMemo } from "react";

/**
 * First / Prev / numbered pages / Next / Last — shared admin grid footer.
 */
export default function TablePagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = "items",
}) {
  const safeTotalPages = Math.max(1, totalPages || 1);
  const safePage = Math.min(Math.max(1, page || 1), safeTotalPages);
  const total = Math.max(0, totalItems || 0);
  const rangeStart = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const rangeEnd = Math.min(safePage * pageSize, total);

  const pageNumbers = useMemo(() => {
    const maxButtons = 7;
    if (safeTotalPages <= maxButtons) {
      return Array.from({ length: safeTotalPages }, (_, i) => i + 1);
    }

    const pages = new Set([1, safeTotalPages, safePage]);
    for (let d = 1; pages.size < maxButtons - 1; d += 1) {
      if (safePage - d > 1) pages.add(safePage - d);
      if (safePage + d < safeTotalPages) pages.add(safePage + d);
      if (pages.size >= maxButtons) break;
    }

    const sorted = Array.from(pages).sort((a, b) => a - b);
    const withGaps = [];
    for (let i = 0; i < sorted.length; i += 1) {
      if (i > 0 && sorted[i] - sorted[i - 1] > 1) withGaps.push("…");
      withGaps.push(sorted[i]);
    }
    return withGaps;
  }, [safePage, safeTotalPages]);

  if (total === 0) return null;

  const btn =
    "inline-flex min-w-[2.25rem] items-center justify-center rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40";
  const idle = "border-slate-200 bg-white text-slate-700 hover:bg-slate-50";
  const active = "border-[#0a66c2] bg-[#0a66c2] text-white";

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <p className="text-sm text-slate-600">
        Showing{" "}
        <span className="font-semibold text-slate-900">
          {rangeStart}–{rangeEnd}
        </span>{" "}
        of <span className="font-semibold text-slate-900">{total}</span> {itemLabel}
        <span className="text-slate-400">
          {" "}
          · {pageSize} per page · Page {safePage} of {safeTotalPages}
        </span>
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={`${btn} ${idle}`}
          disabled={safePage <= 1}
          onClick={() => onPageChange(1)}
          aria-label="First page"
        >
          First
        </button>
        <button
          type="button"
          className={`${btn} ${idle}`}
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Previous page"
        >
          Prev
        </button>

        {pageNumbers.map((n, idx) =>
          n === "…" ? (
            <span key={`gap-${idx}`} className="px-1 text-xs text-slate-400">
              …
            </span>
          ) : (
            <button
              key={n}
              type="button"
              className={`${btn} ${n === safePage ? active : idle}`}
              aria-current={n === safePage ? "page" : undefined}
              onClick={() => onPageChange(n)}
            >
              {n}
            </button>
          )
        )}

        <button
          type="button"
          className={`${btn} ${idle}`}
          disabled={safePage >= safeTotalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Next page"
        >
          Next
        </button>
        <button
          type="button"
          className={`${btn} ${idle}`}
          disabled={safePage >= safeTotalPages}
          onClick={() => onPageChange(safeTotalPages)}
          aria-label="Last page"
        >
          Last
        </button>
      </div>
    </div>
  );
}
