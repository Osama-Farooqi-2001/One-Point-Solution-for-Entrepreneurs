import React, { useState } from "react";
import { resolveMediaUrl } from "../../../src/utils/profileUtils";
import { isOutOfStock, isPurchasable } from "../../../src/api/marketplaceApi";
import LowStockBadge from "./LowStockBadge";
import AppIcon from "../../../src/components/ui/AppIcon";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=800&q=80";

export function formatPrice(amount) {
  return `PKR ${Number(amount || 0).toLocaleString("en-PK")}`;
}

export function unavailableReason(product) {
  if (isPurchasable(product)) return "";
  if (isOutOfStock(product)) return "Out of stock";
  return "Unavailable";
}

/**
 * Storefront listing card — image, seller, price, stock, optional quick-add.
 */
export default function ProductCard({ product, onSelect, onAddToCart, canAddToCart }) {
  const [imgError, setImgError] = useState(false);
  const cover =
    (!imgError && resolveMediaUrl(product.images?.[0])) || FALLBACK_IMAGE;
  const showSale = product.salePrice && product.salePrice < product.price;
  const price = showSale ? product.salePrice : product.price;
  const out = isOutOfStock(product);
  const blocked = Boolean(unavailableReason(product));
  const discountPct = showSale
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;
  const showQuickAdd = Boolean(canAddToCart && onAddToCart && !blocked);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)]">
      <button
        type="button"
        onClick={() => onSelect?.(product)}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-slate-100 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0a66c2]/50"
        aria-label={`View ${product.name}`}
      >
        <img
          src={cover}
          alt=""
          loading="lazy"
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.05] ${
            out ? "opacity-55 grayscale-[0.35]" : ""
          }`}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/35 to-transparent opacity-80" />

        <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {product.isBestSeller ? (
            <span className="rounded-md bg-amber-500 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
              Best seller
            </span>
          ) : null}
          {showSale && discountPct > 0 ? (
            <span className="rounded-md bg-[#0a66c2] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
              −{discountPct}%
            </span>
          ) : null}
          <LowStockBadge product={product} hideInStock />
        </div>

        {out ? (
          <span className="absolute inset-x-3 bottom-3 rounded-lg bg-slate-950/75 px-2.5 py-1.5 text-center text-[11px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
            Out of stock
          </span>
        ) : null}
      </button>

      <div className="flex flex-1 flex-col gap-2 px-3.5 pb-3.5 pt-3">
        <button
          type="button"
          onClick={() => onSelect?.(product)}
          className="text-left focus:outline-none"
        >
          {(product.vendorName || product.category) && (
            <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <span className="truncate text-[#0a66c2]">
                {product.vendorName || "Vendor"}
              </span>
              {product.category ? (
                <>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="truncate">{product.category}</span>
                </>
              ) : null}
            </p>
          )}
          <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-slate-900 transition group-hover:text-[#0a66c2]">
            {product.name}
          </h3>
        </button>

        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div className="min-w-0">
            <p className="text-base font-bold tabular-nums tracking-tight text-slate-950 sm:text-[1.05rem]">
              {formatPrice(price)}
            </p>
            {showSale ? (
              <p className="text-xs tabular-nums text-slate-400 line-through">
                {formatPrice(product.price)}
              </p>
            ) : (
              <p className="text-[11px] font-medium text-slate-400">
                {product.unitOfMeasure || "unit"}
              </p>
            )}
          </div>

          {showQuickAdd ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart?.(product);
              }}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-sm transition hover:bg-[#0a66c2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0a66c2]/40"
              aria-label={`Add ${product.name} to cart`}
              title="Add to cart"
            >
              <AppIcon name="shopping-cart" size="sm" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelect?.(product)}
              className="inline-flex h-9 shrink-0 items-center rounded-full border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition hover:border-[#0a66c2]/40 hover:bg-[#0a66c2]/5 hover:text-[#0a66c2]"
            >
              View
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
