import React, { useCallback, useEffect, useState } from "react";
import ProductImageGallery from "../../components/marketplace/ProductImageGallery";
import LowStockBadge from "../../components/marketplace/LowStockBadge";
import { formatPrice, unavailableReason } from "../../components/marketplace/ProductCard";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import AppIcon from "../../../src/components/ui/AppIcon";
import { useToast } from "../../../src/components/ui/ToastProvider";
import { VIEW_KEYS } from "../../constants/views";
import { fetchMarketplaceItem } from "../../../src/api/marketplaceApi";
import { addToCart } from "../../../src/api/cartApi";
import { normalizeRole, ROLES } from "../../constants/roles";
import { PERMISSIONS } from "../../constants/permissions";

function moneyPrice(product) {
  if (product.salePrice && product.salePrice < product.price) return product.salePrice;
  return product.price;
}

function parseQtyInput(raw) {
  const digits = String(raw ?? "").replace(/[^\d]/g, "");
  if (!digits) return "";
  const n = parseInt(digits, 10);
  return Number.isFinite(n) ? String(n) : "";
}

/**
 * Shopper product detail page — opened from marketplace listing cards.
 */
export default function MarketplaceProductView({ viewParams, navigateToView, auth }) {
  const productId = viewParams?.productId;
  const { showToast, dismissToast } = useToast();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qtyInput, setQtyInput] = useState("1");
  const [qtyError, setQtyError] = useState("");

  const role = normalizeRole(auth?.role);
  const isVendor = role === ROLES.VENDOR;
  const canUseCart =
    !isVendor && auth?.hasPermission?.(PERMISSIONS.CART_VIEW) !== false;

  const goBack = () => navigateToView?.(VIEW_KEYS.MARKETPLACE);
  const goCart = () => navigateToView?.(VIEW_KEYS.CART);

  useEffect(() => {
    let cancelled = false;
    if (!productId) {
      setLoading(false);
      setProduct(null);
      return undefined;
    }
    setLoading(true);
    fetchMarketplaceItem(productId)
      .then((p) => {
        if (!cancelled) {
          setProduct(p);
          setQtyInput("1");
          setQtyError("");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProduct(null);
          showToast({ title: "Product not found", tone: "error" });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productId, showToast]);

  const stock = Math.max(0, Number(product?.stock ?? 0));

  const clampToStock = useCallback(() => {
    const capped = stock > 0 ? stock : 1;
    setQtyInput(String(capped));
    setQtyError("");
    return capped;
  }, [stock]);

  const validateQty = useCallback(
    (raw, { announce = false } = {}) => {
      const parsed = parseQtyInput(raw);
      if (parsed === "") {
        const msg = "Enter a quantity of at least 1.";
        setQtyError(msg);
        if (announce) {
          window.alert(msg);
          setQtyInput("1");
          setQtyError("");
        }
        return null;
      }
      const n = parseInt(parsed, 10);
      if (!Number.isFinite(n) || n < 1) {
        const msg = "Quantity must be at least 1.";
        setQtyError(msg);
        if (announce) {
          window.alert(msg);
          setQtyInput("1");
          setQtyError("");
        }
        return null;
      }
      if (stock > 0 && n > stock) {
        const msg = `Only ${stock} available in stock. You entered ${n}.`;
        setQtyError(msg);
        if (announce) {
          window.alert(msg);
          // After OK, restore to the max allowed quantity.
          clampToStock();
        }
        return null;
      }
      setQtyError("");
      return n;
    },
    [stock, clampToStock]
  );

  const handleQtyChange = (e) => {
    const next = parseQtyInput(e.target.value);
    setQtyInput(next);
    if (next === "") {
      setQtyError("Enter a quantity of at least 1.");
      return;
    }
    validateQty(next, { announce: false });
  };

  const handleQtyBlur = () => {
    if (qtyInput === "") {
      setQtyInput("1");
      setQtyError("");
      return;
    }
    const n = validateQty(qtyInput, { announce: true });
    if (n != null) setQtyInput(String(n));
  };

  const bumpQty = (delta) => {
    const current = parseInt(qtyInput, 10);
    const base = Number.isFinite(current) && current > 0 ? current : 1;
    const next = Math.max(1, base + delta);
    if (stock > 0 && next > stock) {
      window.alert(`Only ${stock} available in stock.`);
      clampToStock();
      return;
    }
    setQtyInput(String(next));
    setQtyError("");
  };

  const handleAdd = useCallback(() => {
    if (!product) return;
    const n = validateQty(qtyInput, { announce: true });
    if (n == null) return;
    try {
      addToCart(product, n);
      const id = showToast({
        title: "Added to cart",
        description: `${n} × ${product.name}`,
        actionProps: {
          children: "View cart",
          onClick() {
            dismissToast(id);
            goCart();
          },
        },
      });
      setQtyError("");
    } catch (err) {
      const msg = err?.message || "Unable to add to cart.";
      window.alert(msg);
      if (/stock|available/i.test(msg)) {
        clampToStock();
      } else {
        setQtyError(msg);
      }
    }
  }, [product, qtyInput, validateQty, showToast, dismissToast, clampToStock]);

  if (loading) {
    return (
      <div className="py-16">
        <LoadingInline label="Loading product…" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
        <p className="text-lg font-semibold text-slate-900">Product not found</p>
        <button
          type="button"
          onClick={goBack}
          className="mt-5 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Marketplace
        </button>
      </div>
    );
  }

  const blocked = unavailableReason(product);
  const qtyNum = parseInt(qtyInput, 10);
  const overStock = Number.isFinite(qtyNum) && stock > 0 && qtyNum > stock;

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl">
      <nav className="mb-5 flex min-w-0 flex-wrap items-center gap-1.5 text-sm text-slate-500">
        <button type="button" onClick={goBack} className="shrink-0 hover:text-[#0a66c2]">
          Marketplace
        </button>
        <span aria-hidden="true">/</span>
        <span className="min-w-0 truncate font-medium text-slate-800">{product.name}</span>
      </nav>

      <div className="grid min-w-0 gap-6 lg:grid-cols-2 lg:items-start lg:gap-10">
        <ProductImageGallery
          images={product.images}
          alt={product.name}
          layout="pdp"
        />

        <div className="min-w-0">
          <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {product.category || "General"}
              </p>
              <h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {product.name}
              </h1>
              {product.isBestSeller ? (
                <span className="mt-2 inline-flex rounded-md bg-amber-500 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                  Best seller
                </span>
              ) : null}
            </div>
            <LowStockBadge product={product} />
          </div>

          <div className="mt-5 border-y border-slate-200 py-5">
            <div className="flex flex-wrap items-end gap-3">
              <p className="text-3xl font-bold tabular-nums text-slate-900">
                {formatPrice(moneyPrice(product))}
              </p>
              {product.salePrice && product.salePrice < product.price ? (
                <p className="pb-1 text-lg tabular-nums text-slate-400 line-through">
                  {formatPrice(product.price)}
                </p>
              ) : null}
            </div>
            <p className="mt-2 break-words text-sm text-slate-500">
              Sold by {product.vendorName || "Vendor"}
              {stock > 0 ? (
                <span className="text-slate-400"> · {stock} in stock</span>
              ) : (
                <span className="text-red-600"> · Out of stock</span>
              )}
            </p>
          </div>

          <div className="mt-5 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Product description
            </p>
            {product.description ? (
              <p className="mt-2 break-words whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                {product.description}
              </p>
            ) : (
              <p className="mt-2 text-sm italic text-slate-400">No description.</p>
            )}
          </div>

          {blocked ? (
            <p className="mt-6 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
              {blocked}
            </p>
          ) : null}

          {canUseCart && !blocked ? (
            <div className="mt-8 space-y-3">
              <div>
                <label
                  htmlFor="product-qty"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400"
                >
                  Quantity
                </label>
                <div className="flex flex-wrap gap-3">
                  <div
                    className={`inline-flex h-12 items-center rounded-full border bg-white ${
                      qtyError || overStock ? "border-red-400" : "border-slate-300"
                    }`}
                  >
                    <button
                      type="button"
                      className="px-4 text-lg font-semibold text-slate-600 disabled:opacity-40"
                      onClick={() => bumpQty(-1)}
                      disabled={parseInt(qtyInput, 10) <= 1}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <input
                      id="product-qty"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={qtyInput}
                      onChange={handleQtyChange}
                      onBlur={handleQtyBlur}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAdd();
                        }
                      }}
                      aria-invalid={Boolean(qtyError || overStock)}
                      aria-describedby={qtyError ? "product-qty-error" : undefined}
                      className="w-14 border-0 bg-transparent text-center text-sm font-semibold tabular-nums text-slate-900 outline-none focus:ring-0"
                    />
                    <button
                      type="button"
                      className="px-4 text-lg font-semibold text-slate-600 disabled:opacity-40"
                      onClick={() => bumpQty(1)}
                      disabled={stock > 0 && parseInt(qtyInput, 10) >= stock}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={Boolean(qtyError || overStock) || stock <= 0}
                    className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#0a66c2] px-6 text-sm font-semibold text-white hover:bg-[#004182] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:min-w-[12rem]"
                  >
                    <AppIcon name="shopping-cart" size="sm" />
                    Add to cart
                  </button>
                </div>
                {qtyError || overStock ? (
                  <p id="product-qty-error" className="mt-2 text-sm font-medium text-red-600">
                    {qtyError || `Only ${stock} available in stock.`}
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">
                    Type the quantity you want (max {stock}).
                  </p>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
