import React, { useEffect, useMemo, useRef, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import { useToast } from "../../../src/components/ui/ToastProvider";
import { VIEW_KEYS } from "../../constants/views";
import {
  createVendorProduct,
  fetchVendorProduct,
  updateVendorProduct,
  uploadProductImages,
} from "../../../src/api/vendorProductsApi";
import { resolveMediaUrl } from "../../../src/utils/profileUtils";

const STEPS = [
  { key: "basics", label: "Basics" },
  { key: "pricing", label: "Pricing & stock" },
  { key: "images", label: "Images" },
];

const MAX_IMAGES = 6;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const EMPTY = {
  name: "",
  sku: "",
  categoryId: "",
  description: "",
  unitOfMeasure: "unit",
  price: "",
  wholesalePrice: "",
  initialQuantity: "",
  isBestSeller: false,
};

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]";

function Field({ label, required, error, hint, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-900">
        {label} {required ? <span className="text-red-500">*</span> : null}
      </label>
      {children}
      {hint && !error ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

function validateStep(step, form, isEdit) {
  const errors = {};
  if (step === 0) {
    if (!form.name.trim()) errors.name = "Product name is required.";
    else if (form.name.trim().length < 3) errors.name = "Name must be at least 3 characters.";
    if (!form.unitOfMeasure.trim()) errors.unitOfMeasure = "Unit of measure is required.";
    if (form.categoryId && (!Number.isInteger(Number(form.categoryId)) || Number(form.categoryId) < 1)) {
      errors.categoryId = "Category ID must be a positive whole number.";
    }
  }
  if (step === 1) {
    const price = Number(form.price);
    if (form.price === "" || !(price > 0)) errors.price = "Enter a price greater than 0.";
    if (form.wholesalePrice !== "") {
      const w = Number(form.wholesalePrice);
      if (!(w > 0)) errors.wholesalePrice = "Wholesale price must be greater than 0.";
      else if (price > 0 && w > price) errors.wholesalePrice = "Wholesale price cannot exceed price.";
    }
    if (!isEdit) {
      const q = Number(form.initialQuantity);
      if (form.initialQuantity === "" || !Number.isInteger(q) || q < 0) {
        errors.initialQuantity = "Enter a whole number (0 or more).";
      }
    }
  }
  return errors;
}

export default function ProductFormView({ viewParams, navigateToView }) {
  const productId = viewParams?.productId;
  const isEdit = Boolean(productId);
  const { showToast } = useToast();
  const fileRef = useRef(null);

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [existingImages, setExistingImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [currentStock, setCurrentStock] = useState(null);

  useEffect(() => {
    if (!isEdit) return undefined;
    let cancelled = false;
    setLoading(true);
    fetchVendorProduct(productId)
      .then((p) => {
        if (cancelled) return;
        setForm({
          name: p.name || "",
          sku: p.sku || "",
          categoryId: p.categoryId ?? "",
          description: p.description || "",
          unitOfMeasure: p.unitOfMeasure || "unit",
          price: p.price ?? "",
          wholesalePrice: p.wholesalePrice ?? "",
          initialQuantity: "",
          isBestSeller: Boolean(p.isBestSeller),
        });
        setExistingImages(p.images || []);
        setCurrentStock(p.stock);
      })
      .catch((err) => {
        if (!cancelled) showToast(err?.message || "Unable to load product.", { tone: "error" });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const previews = useMemo(
    () => newFiles.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [newFiles]
  );
  useEffect(
    () => () => previews.forEach((p) => URL.revokeObjectURL(p.url)),
    [previews]
  );

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleFiles = (fileList) => {
    const picked = Array.from(fileList || []);
    const accepted = [];
    for (const file of picked) {
      if (!file.type.startsWith("image/")) {
        showToast(`${file.name} is not an image.`, { tone: "warning" });
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        showToast(`${file.name} is larger than 5 MB.`, { tone: "warning" });
        continue;
      }
      accepted.push(file);
    }
    const room = MAX_IMAGES - existingImages.length - newFiles.length;
    if (accepted.length > room) {
      showToast(`You can attach up to ${MAX_IMAGES} images.`, { tone: "warning" });
    }
    if (room > 0 && accepted.length) setNewFiles((prev) => [...prev, ...accepted.slice(0, room)]);
    if (fileRef.current) fileRef.current.value = "";
  };

  const next = () => {
    const errs = validateStep(step, form, isEdit);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const back = () => setStep((s) => Math.max(0, s - 1));

  const goBackToList = () => navigateToView?.(VIEW_KEYS.PRODUCTS_MANAGE);

  const handleSave = async () => {
    for (const s of [0, 1]) {
      const errs = validateStep(s, form, isEdit);
      if (Object.keys(errs).length) {
        setErrors(errs);
        setStep(s);
        return;
      }
    }
    setSaving(true);
    let savedId = productId;
    try {
      if (isEdit) {
        await updateVendorProduct(productId, form);
      } else {
        const created = await createVendorProduct(form);
        savedId = created?.id;
      }
      if (newFiles.length && savedId != null) {
        try {
          await uploadProductImages(savedId, newFiles);
        } catch (imgErr) {
          showToast(
            `Product saved, but images failed to upload: ${imgErr?.message || "unknown error"}`,
            { tone: "warning" }
          );
          navigateToView?.(VIEW_KEYS.PRODUCTS_DETAIL, { productId: savedId });
          return;
        }
      }
      showToast(isEdit ? "Product updated." : "Product listed — now live on Marketplace Home.");
      if (savedId != null) {
        navigateToView?.(VIEW_KEYS.PRODUCTS_DETAIL, { productId: savedId });
      } else {
        goBackToList();
      }
    } catch (err) {
      if (err?.fieldErrors && typeof err.fieldErrors === "object") {
        const mapped = {};
        Object.entries(err.fieldErrors).forEach(([k, v]) => {
          const key = k.charAt(0).toLowerCase() + k.slice(1);
          mapped[key] = Array.isArray(v) ? v[0] : String(v);
        });
        setErrors((prev) => ({ ...prev, ...mapped }));
      }
      showToast(err?.message || "Unable to save product.", { tone: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <PageHeader title="Edit product" icon="package" />
        <LoadingInline label="Loading product…" />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={isEdit ? "Edit product" : "Add product"}
        icon="package"
        subtitle=""
      />

      <ol className="mb-6 flex flex-wrap gap-2">
        {STEPS.map((s, i) => (
          <li
            key={s.key}
            className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold ${
              i === step
                ? "border-[#0a66c2] bg-blue-50 text-[#0a66c2]"
                : i < step
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            <span className="tabular-nums">{i + 1}.</span> {s.label}
          </li>
        ))}
      </ol>

      <div className="max-w-3xl space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        {step === 0 && (
          <>
            <Field label="Product name" required error={errors.name}>
              <input
                className={inputClass}
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                maxLength={150}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="SKU" hint="Optional unique stock code." error={errors.sku}>
                <input
                  className={inputClass}
                  value={form.sku}
                  onChange={(e) => setField("sku", e.target.value)}
                />
              </Field>
              <Field label="Category ID" hint="Optional numeric category." error={errors.categoryId}>
                <input
                  type="number"
                  min={1}
                  className={inputClass}
                  value={form.categoryId}
                  onChange={(e) => setField("categoryId", e.target.value)}
                />
              </Field>
            </div>
            <Field label="Unit of measure" required error={errors.unitOfMeasure}>
              <input
                className={inputClass}
                value={form.unitOfMeasure}
                onChange={(e) => setField("unitOfMeasure", e.target.value)}
                placeholder="unit, kg, box…"
              />
            </Field>
            <Field label="Description" error={errors.description}>
              <textarea
                rows={4}
                className={inputClass}
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
              />
            </Field>
          </>
        )}

        {step === 1 && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Price (PKR)" required error={errors.price}>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  className={inputClass}
                  value={form.price}
                  onChange={(e) => setField("price", e.target.value)}
                />
              </Field>
              <Field
                label="Wholesale / sale price (PKR)"
                hint="Optional. Shown as the discounted price when lower than price."
                error={errors.wholesalePrice}
              >
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  className={inputClass}
                  value={form.wholesalePrice}
                  onChange={(e) => setField("wholesalePrice", e.target.value)}
                />
              </Field>
            </div>
            {isEdit ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                Current stock: <span className="font-semibold tabular-nums">{currentStock ?? "—"}</span>.
                To change quantity, use{" "}
                <button
                  type="button"
                  className="font-semibold text-[#0a66c2] hover:underline"
                  onClick={() => navigateToView?.(VIEW_KEYS.PRODUCTS_INVENTORY)}
                >
                  Inventory adjustments
                </button>
                .
              </div>
            ) : (
              <Field
                label="Initial quantity"
                required
                hint="Starting stock for this product."
                error={errors.initialQuantity}
              >
                <input
                  type="number"
                  min={0}
                  step={1}
                  className={inputClass}
                  value={form.initialQuantity}
                  onChange={(e) => setField("initialQuantity", e.target.value)}
                />
              </Field>
            )}

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
              <input
                type="checkbox"
                checked={Boolean(form.isBestSeller)}
                onChange={(e) => setField("isBestSeller", e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
              />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-slate-900">
                  Mark as Best Seller
                </span>
                <span className="mt-0.5 block text-xs text-slate-600">
                  Shows a Best Seller tag on the marketplace. Each vendor can appoint at most 3
                  products, and at most 3 new appointments per rolling 7-day week.
                </span>
                {errors.isBestSeller ? (
                  <span className="mt-1 block text-xs text-red-600">{errors.isBestSeller}</span>
                ) : null}
              </span>
            </label>
          </>
        )}

        {step === 2 && (
          <>
            <p className="text-sm text-slate-600">
              Add up to {MAX_IMAGES} images (PNG/JPG/WEBP, 5 MB each). The first image is the cover.
            </p>
            {existingImages.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Current images
                </p>
                <div className="flex flex-wrap gap-3">
                  {existingImages.map((src, i) => (
                    <img
                      key={`${src}-${i}`}
                      src={resolveMediaUrl(src)}
                      alt={`Product ${i + 1}`}
                      className="h-24 w-24 rounded-xl border border-slate-200 object-cover"
                    />
                  ))}
                </div>
              </div>
            )}
            {previews.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  To upload
                </p>
                <div className="flex flex-wrap gap-3">
                  {previews.map((p, i) => (
                    <div key={p.url} className="relative">
                      <img
                        src={p.url}
                        alt={p.file.name}
                        className="h-24 w-24 rounded-xl border border-slate-200 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setNewFiles((prev) => prev.filter((_, idx) => idx !== i))}
                        className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-slate-900 text-xs text-white"
                        aria-label={`Remove ${p.file.name}`}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={existingImages.length + newFiles.length >= MAX_IMAGES}
                className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Choose images
              </button>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={step === 0 ? goBackToList : back}
            disabled={saving}
            className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {step === 0 ? "Cancel" : "Back"}
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={next}
              className="rounded-full bg-[#0a66c2] px-6 py-2 text-sm font-semibold text-white hover:bg-[#004182]"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="rounded-full bg-[#0a66c2] px-6 py-2 text-sm font-semibold text-white hover:bg-[#004182] disabled:opacity-50"
            >
              {saving ? "Saving…" : isEdit ? "Save changes" : "Create product"}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
