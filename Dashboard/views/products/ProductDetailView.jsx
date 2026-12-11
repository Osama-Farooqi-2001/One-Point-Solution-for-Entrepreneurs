import React, { useCallback, useEffect, useState } from "react";
import ProductImageGallery from "../../components/marketplace/ProductImageGallery";
import LowStockBadge from "../../components/marketplace/LowStockBadge";
import ProductStatusBadge, {
  productStatusInfo,
} from "../../components/products/ProductStatusBadge";
import ConfirmDialog from "../../../src/components/ui/ConfirmDialog";
import AppIcon from "../../../src/components/ui/AppIcon";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import { useToast } from "../../../src/components/ui/ToastProvider";
import { VIEW_KEYS } from "../../constants/views";
import {
  activateVendorProduct,
  applyProductActiveState,
  canToggleProductActive,
  deactivateVendorProduct,
  deleteVendorProduct,
  fetchVendorProduct,
} from "../../../src/api/vendorProductsApi";
import { isOutOfStock, stockLabel } from "../../../src/api/marketplaceApi";

function money(n) {
  return `PKR ${Number(n || 0).toLocaleString("en-PK")}`;
}

export default function ProductDetailView({ viewParams, navigateToView }) {
  const productId = viewParams?.productId;
  const { showToast } = useToast();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [toggling, setToggling] = useState(false);

  const load = useCallback(async () => {
    if (!productId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const p = await fetchVendorProduct(productId);
      setProduct(p);
    } catch (err) {
      setProduct(null);
      showToast(err?.message || "Unable to load product.", { tone: "error" });
    } finally {
      setLoading(false);
    }
  }, [productId, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const goInventory = () => navigateToView?.(VIEW_KEYS.PRODUCTS_INVENTORY);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteVendorProduct(productId);
      showToast("Product deleted.");
      setDeleteOpen(false);
      goInventory();
    } catch (err) {
      showToast(err?.message || "Unable to delete product.", { tone: "error" });
    } finally {
      setDeleting(false);
    }
  };

  const handleActivate = async () => {
    if (!product) return;
    setToggling(true);
    try {
      await activateVendorProduct(product.id);
      setProduct((prev) => applyProductActiveState(prev, true));
      showToast("Product activated — now visible in the marketplace.");
    } catch (err) {
      showToast(err?.message || "Unable to activate product.", { tone: "error" });
    } finally {
      setToggling(false);
    }
  };

  const handleDeactivate = async () => {
    if (!product) return;
    setToggling(true);
    try {
      await deactivateVendorProduct(product.id);
      setProduct((prev) => applyProductActiveState(prev, false));
      showToast("Product deactivated — hidden from the marketplace.");
      setDeactivateOpen(false);
    } catch (err) {
      showToast(err?.message || "Unable to deactivate product.", { tone: "error" });
    } finally {
      setToggling(false);
    }
  };

  const sale =
    product?.salePrice && product.salePrice < product.price
      ? product.salePrice
      : null;
  const discountPct = sale
    ? Math.round(((product.price - sale) / product.price) * 100)
    : 0;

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
        <p className="mt-1 text-sm text-slate-500">
          It may have been removed or you don’t have access.
        </p>
        <button
          type="button"
          onClick={goInventory}
          className="mt-5 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Back to inventory
        </button>
      </div>
    );
  }

  const status = productStatusInfo(product);
  const canToggle = canToggleProductActive(product);
  const isLive =
    product.isActive === true || status.key === "active";

  return (
    <div className="mx-auto max-w-6xl">
      {/* Breadcrumb */}
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        <button
          type="button"
          onClick={() => navigateToView?.(VIEW_KEYS.MARKETPLACE)}
          className="hover:text-[#0a66c2]"
        >
          Marketplace
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={goInventory}
          className="hover:text-[#0a66c2]"
        >
          My Inventory
        </button>
        <span aria-hidden="true">/</span>
        <span className="truncate font-medium text-slate-800">{product.name}</span>
      </nav>

      {/* PDP hero */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
        <ProductImageGallery
          images={product.images}
          alt={product.name}
          layout="pdp"
        />

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              {product.category || "Product"}
            </span>
            <ProductStatusBadge product={product} />
            <LowStockBadge product={product} />
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {product.name}
          </h1>

          {product.sku ? (
            <p className="mt-1.5 text-sm text-slate-500">
              SKU <span className="font-mono text-slate-700">{product.sku}</span>
            </p>
          ) : null}

          <div className="mt-5 border-y border-slate-200 py-5">
            <div className="flex flex-wrap items-end gap-3">
              <p className="text-3xl font-bold tabular-nums tracking-tight text-slate-900">
                {money(sale ?? product.price)}
              </p>
              {sale ? (
                <>
                  <p className="pb-1 text-lg tabular-nums text-slate-400 line-through">
                    {money(product.price)}
                  </p>
                  <span className="mb-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                    −{discountPct}%
                  </span>
                </>
              ) : null}
            </div>
            <p
              className={`mt-3 text-sm font-semibold ${
                isOutOfStock(product) ? "text-red-600" : "text-emerald-700"
              }`}
            >
              {stockLabel(product)}
            </p>
          </div>

          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Product description
            </p>
            {product.description ? (
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                {product.description}
              </p>
            ) : (
              <p className="mt-2 text-sm italic text-slate-400">
                No description added yet.
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                navigateToView?.(VIEW_KEYS.PRODUCTS_NEW, {
                  productId: product.id,
                })
              }
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#0a66c2] px-6 text-sm font-semibold text-white hover:bg-[#004182] sm:flex-none"
            >
              <AppIcon name="settings" size="sm" />
              Edit product
            </button>
            {canToggle && !isLive ? (
              <button
                type="button"
                disabled={toggling}
                onClick={handleActivate}
                className="inline-flex h-11 items-center justify-center rounded-full bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                {toggling ? "Updating…" : "Activate"}
              </button>
            ) : null}
            {canToggle && isLive ? (
              <button
                type="button"
                disabled={toggling}
                onClick={() => setDeactivateOpen(true)}
                className="inline-flex h-11 items-center justify-center rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
              >
                Deactivate
              </button>
            ) : null}
            <button
              type="button"
              onClick={goInventory}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              Adjust stock
            </button>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex h-11 items-center justify-center rounded-full border border-red-200 bg-white px-5 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              Delete
            </button>
          </div>

          <dl className="mt-8 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-3">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Status
              </dt>
              <dd className="mt-1 text-sm font-semibold text-slate-900">
                {status.label}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Vendor
              </dt>
              <dd className="mt-1 truncate text-sm font-semibold text-slate-900">
                {product.vendorName || "You"}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Unit
              </dt>
              <dd className="mt-1 text-sm font-semibold capitalize text-slate-900">
                {product.unitOfMeasure || "unit"}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete product?"
        message={`"${product.name}" will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete"
        tone="danger"
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setDeleteOpen(false)}
      />

      <ConfirmDialog
        open={deactivateOpen}
        title="Deactivate product?"
        message={`"${product.name}" will be hidden from the marketplace. You can activate it again later.`}
        confirmLabel="Deactivate"
        busy={toggling}
        onConfirm={handleDeactivate}
        onCancel={() => !toggling && setDeactivateOpen(false)}
      />
    </div>
  );
}
