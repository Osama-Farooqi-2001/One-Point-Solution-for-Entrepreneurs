import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import AppIcon from "../../../src/components/ui/AppIcon";

const ACCEPT = "image/png,image/jpeg,image/webp,application/pdf";
const MAX_BYTES = 8 * 1024 * 1024;

function isPdf(url = "", contentType = "", fileName = "") {
  return (
    /pdf/i.test(contentType) ||
    /\.pdf($|\?)/i.test(url) ||
    /\.pdf$/i.test(fileName)
  );
}

function isImage(url = "", contentType = "", fileName = "") {
  if (/^image\//i.test(contentType)) return true;
  if (/\.(png|jpe?g|webp|gif)($|\?)/i.test(url)) return true;
  if (/\.(png|jpe?g|webp|gif)$/i.test(fileName)) return true;
  return false;
}

/**
 * Bank transfer proof: upload image/PDF, preview, view, download, and verify actions.
 */
export default function BankTransferProofPanel({
  mode = "upload", // upload | manage
  proof = null,
  uploading = false,
  verifying = false,
  disabled = false,
  canVerify = false,
  canUpload = true,
  onUploadProof,
  onApprove,
  onReject,
  requireFileOnSubmit = false,
}) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const proofUrl = proof?.url || "";
  const proofName = proof?.fileName || "payment-proof";
  const proofIsPdf = isPdf(proofUrl, proof?.contentType, proofName);
  const proofIsImage = isImage(proofUrl, proof?.contentType, proofName);
  const localIsPdf = file ? isPdf("", file.type, file.name) : false;
  const localIsImage = file ? isImage("", file.type, file.name) : false;

  const statusLabel = useMemo(() => {
    const s = String(proof?.status || "").toLowerCase();
    if (s.includes("approv") || s === "paid" || s === "verified") return "Verified";
    if (s.includes("reject")) return "Rejected";
    if (proofUrl) return "Awaiting verification";
    return "Not uploaded";
  }, [proof?.status, proofUrl]);

  const pickFile = (next) => {
    if (!next) return;
    if (!ACCEPT.split(",").includes(next.type)) {
      setError("Use a PNG, JPG, WEBP, or PDF file.");
      return;
    }
    if (next.size > MAX_BYTES) {
      setError("File must be 8 MB or smaller.");
      return;
    }
    setError("");
    setFile(next);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled || !canUpload) return;
    pickFile(e.dataTransfer.files?.[0]);
  };

  const handleUpload = async () => {
    if (!file) {
      if (requireFileOnSubmit) setError("Please attach your transfer receipt.");
      return;
    }
    await onUploadProof?.(file, { transactionReference: reference.trim() || undefined });
    setFile(null);
    setReference("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-4">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg bg-[#e8f1fb] text-[#0a66c2]">
            <AppIcon name="upload" size="sm" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Bank transfer proof</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Upload a PNG, JPG, WEBP, or PDF receipt. Reviewers can view, download, and verify.
            </p>
          </div>
        </div>
        {proofUrl || mode === "manage" ? (
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              statusLabel === "Verified"
                ? "bg-emerald-50 text-emerald-700"
                : statusLabel === "Rejected"
                  ? "bg-red-50 text-red-700"
                  : "bg-amber-50 text-amber-800"
            }`}
          >
            {statusLabel}
          </span>
        ) : null}
      </div>

      <div className="space-y-4 p-5">
        {proofUrl ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="truncate text-sm font-medium text-slate-800">{proofName}</p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={proofUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <AppIcon name="eye" size="sm" className="!h-3.5 !w-3.5" />
                  View
                </a>
                <a
                  href={proofUrl}
                  download={proofName}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <AppIcon name="upload" size="sm" className="!h-3.5 !w-3.5 rotate-180" />
                  Download
                </a>
              </div>
            </div>

            <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white">
              {proofIsImage ? (
                <img
                  src={proofUrl}
                  alt="Payment proof"
                  className="mx-auto max-h-80 w-full object-contain"
                />
              ) : proofIsPdf ? (
                <iframe
                  title="Payment proof PDF"
                  src={proofUrl}
                  className="h-80 w-full"
                />
              ) : (
                <div className="flex h-40 flex-col items-center justify-center gap-2 text-slate-500">
                  <AppIcon name="file-text" size="lg" />
                  <p className="text-xs">Preview unavailable — use View or Download.</p>
                </div>
              )}
            </div>

            {proof?.transactionReference ? (
              <p className="mt-2 text-xs text-slate-500">
                Reference:{" "}
                <span className="font-mono font-medium text-slate-700">
                  {proof.transactionReference}
                </span>
              </p>
            ) : null}

            {canVerify ? (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  disabled={verifying}
                  onClick={onApprove}
                  className="rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  {verifying ? "Saving…" : "Verify & approve"}
                </button>
                <button
                  type="button"
                  disabled={verifying}
                  onClick={onReject}
                  className="rounded-full border border-red-300 px-5 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {canUpload ? (
          <>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (!disabled) setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => !disabled && inputRef.current?.click()}
              className={`rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
                disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
              } ${
                dragOver
                  ? "border-[#0a66c2] bg-blue-50"
                  : "border-slate-300 bg-slate-50 hover:border-slate-400"
              }`}
            >
              <AppIcon name="file-text" size="lg" className="mx-auto text-slate-400" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                {file ? file.name : "Drop receipt here or click to browse"}
              </p>
              <p className="mt-1 text-xs text-slate-400">PNG, JPG, WEBP, or PDF · max 8 MB</p>
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPT}
                disabled={disabled}
                className="hidden"
                onChange={(e) => pickFile(e.target.files?.[0])}
              />
            </div>

            {file && previewUrl ? (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                {localIsImage ? (
                  <img
                    src={previewUrl}
                    alt="Selected proof preview"
                    className="mx-auto max-h-56 w-full object-contain"
                  />
                ) : localIsPdf ? (
                  <iframe title="Selected PDF preview" src={previewUrl} className="h-56 w-full" />
                ) : null}
              </div>
            ) : null}

            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Transaction reference (optional)"
              disabled={disabled}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm disabled:opacity-60"
            />

            {error ? <p className="text-xs text-red-600">{error}</p> : null}

            {mode === "manage" || onUploadProof ? (
              <button
                type="button"
                disabled={!file || uploading || disabled}
                onClick={handleUpload}
                className="inline-flex h-10 w-full items-center justify-center rounded-full bg-[#0a66c2] text-sm font-semibold text-white hover:bg-[#004182] disabled:opacity-50"
              >
                {uploading ? "Uploading…" : proofUrl ? "Replace proof" : "Upload proof"}
              </button>
            ) : (
              <p className="text-xs text-slate-500">
                Attach your receipt now — it will upload when you place the order.
              </p>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}

/** Controlled upload picker used on checkout (parent reads selection via ref). */
export const BankTransferCheckoutAttach = forwardRef(function BankTransferCheckoutAttach(
  { disabled = false },
  ref
) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useImperativeHandle(ref, () => ({
    getPayload: () =>
      file ? { file, transactionReference: reference.trim() || undefined } : null,
    clear: () => {
      setFile(null);
      setReference("");
      setError("");
      if (inputRef.current) inputRef.current.value = "";
    },
    validate: () => {
      if (!file) {
        setError("Please attach your bank transfer receipt (image or PDF).");
        return false;
      }
      setError("");
      return true;
    },
  }));

  const pickFile = (next) => {
    if (!next) return;
    if (!ACCEPT.split(",").includes(next.type)) {
      setError("Use a PNG, JPG, WEBP, or PDF file.");
      return;
    }
    if (next.size > MAX_BYTES) {
      setError("File must be 8 MB or smaller.");
      return;
    }
    setError("");
    setFile(next);
  };

  const localIsPdf = file ? isPdf("", file.type, file.name) : false;
  const localIsImage = file ? isImage("", file.type, file.name) : false;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-slate-50 px-5 py-4">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg bg-[#e8f1fb] text-[#0a66c2]">
            <AppIcon name="upload" size="sm" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Upload transfer receipt</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Attach a PNG, JPG, WEBP, or PDF. After ordering, vendors can view, download, and
              verify it.
            </p>
          </div>
        </div>
      </div>
      <div className="space-y-3 p-5">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (!disabled) pickFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => !disabled && inputRef.current?.click()}
          className={`rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
            disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
          } ${
            dragOver
              ? "border-[#0a66c2] bg-blue-50"
              : "border-slate-300 bg-slate-50 hover:border-slate-400"
          }`}
        >
          <AppIcon name="file-text" size="lg" className="mx-auto text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700">
            {file ? file.name : "Drop receipt here or click to browse"}
          </p>
          <p className="mt-1 text-xs text-slate-400">PNG, JPG, WEBP, or PDF · max 8 MB</p>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            disabled={disabled}
            className="hidden"
            onChange={(e) => pickFile(e.target.files?.[0])}
          />
        </div>

        {file && previewUrl ? (
          <div className="overflow-hidden rounded-xl border border-slate-200">
            {localIsImage ? (
              <img
                src={previewUrl}
                alt="Receipt preview"
                className="mx-auto max-h-48 w-full object-contain"
              />
            ) : localIsPdf ? (
              <iframe title="Receipt PDF preview" src={previewUrl} className="h-48 w-full" />
            ) : null}
          </div>
        ) : null}

        <input
          type="text"
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder="Transaction reference (optional)"
          disabled={disabled}
          className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm disabled:opacity-60"
        />
        {error ? <p className="text-xs text-red-600">{error}</p> : null}
      </div>
    </div>
  );
});
