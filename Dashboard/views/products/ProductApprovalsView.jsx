import React, { useCallback, useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import ProductImageGallery from "../../components/marketplace/ProductImageGallery";
import ModalShell from "../../components/products/ModalShell";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import { useToast } from "../../../src/components/ui/ToastProvider";
import { VIEW_KEYS } from "../../constants/views";
import {
  fetchPendingProductApprovals,
  setProductApproval,
} from "../../../src/api/vendorProductsApi";
import { resolveMediaUrl } from "../../../src/utils/profileUtils";

const money = (n) => `PKR ${Number(n || 0).toLocaleString("en-PK")}`;

function DecisionModal({ product, approved, onClose, onDone }) {
  const { showToast } = useToast();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!approved && !reason.trim()) {
      setError("A rejection reason is required.");
      return;
    }
    setSaving(true);
    try {
      await setProductApproval(product.id, {
        approved,
        reason: reason.trim(),
        itemName: product.name,
        userName: product.vendorName,
      });
      showToast(approved ? `Approved "${product.name}".` : `Rejected "${product.name}".`);
      onDone(product.id);
    } catch (err) {
      showToast(err?.message || "Unable to update product.", { tone: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      open
      title={approved ? "Approve product" : "Reject product"}
      subtitle={product.name}
      onClose={() => !saving && onClose()}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
          {approved ? "Comment (optional)" : "Reason for rejection"}
          <textarea
            rows={4}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError("");
            }}
            placeholder={approved ? "Optional note for the vendor" : "Explain what needs to change"}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm normal-case focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
          />
        </label>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="h-10 rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className={`h-10 rounded-full px-5 text-sm font-semibold text-white disabled:opacity-50 ${
              approved ? "bg-emerald-600 hover:bg-emerald-500" : "bg-red-600 hover:bg-red-500"
            }`}
          >
            {saving ? "Saving…" : approved ? "Approve" : "Reject"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

export default function ProductApprovalsView({ navigateToView }) {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(null);
  const [decision, setDecision] = useState(null); // { product, approved }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await fetchPendingProductApprovals());
    } catch (err) {
      setItems([]);
      showToast(err?.message || "Unable to load pending products.", { tone: "error" });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <PageHeader
        title="Product Approvals"
        icon="package"
        subtitle=""
      />

      {loading ? (
        <LoadingInline label="Loading pending products…" />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
          <p className="font-semibold text-slate-900">No pending approvals</p>
          <p className="mt-1 text-sm text-slate-500">New vendor submissions will appear here.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((p) => (
            <div
              key={p.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <button
                type="button"
                onClick={() => setPreview(p)}
                className="relative aspect-[4/3] bg-slate-100"
                aria-label={`Preview images for ${p.name}`}
              >
                {p.images?.[0] ? (
                  <img
                    src={resolveMediaUrl(p.images[0])}
                    alt={p.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full items-center justify-center text-sm text-slate-400">
                    No image
                  </span>
                )}
                {p.images?.length > 1 && (
                  <span className="absolute bottom-2 right-2 rounded-md bg-slate-900/70 px-2 py-0.5 text-xs text-white">
                    {p.images.length} photos
                  </span>
                )}
              </button>
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {p.category}
                </p>
                <h3 className="mt-1 text-sm font-semibold text-slate-900">{p.name}</h3>
                <p className="text-xs text-slate-500">by {p.vendorName}</p>
                <p className="mt-2 line-clamp-3 text-sm text-slate-600">
                  {p.description || "No description."}
                </p>
                <p className="mt-3 text-sm font-bold tabular-nums text-slate-900">
                  {money(p.price)}{" "}
                  <span className="font-normal text-slate-400">· {p.stock} in stock</span>
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-4 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setDecision({ product: p, approved: true })}
                    className="flex-1 rounded-full bg-emerald-600 px-3 py-2 text-white hover:bg-emerald-500"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setDecision({ product: p, approved: false })}
                    className="flex-1 rounded-full border border-red-300 px-3 py-2 text-red-700 hover:bg-red-50"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateToView?.(VIEW_KEYS.PRODUCTS_DETAIL, { productId: p.id })}
                    className="rounded-full border border-slate-300 px-3 py-2 text-slate-700 hover:bg-slate-50"
                  >
                    Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ModalShell
        open={Boolean(preview)}
        title={preview?.name || "Preview"}
        subtitle=""
        onClose={() => setPreview(null)}
        wide
      >
        {preview ? <ProductImageGallery images={preview.images} alt={preview.name} /> : null}
      </ModalShell>

      {decision && (
        <DecisionModal
          product={decision.product}
          approved={decision.approved}
          onClose={() => setDecision(null)}
          onDone={(id) => {
            setItems((prev) => prev.filter((p) => p.id !== id));
            setDecision(null);
          }}
        />
      )}
    </>
  );
}
