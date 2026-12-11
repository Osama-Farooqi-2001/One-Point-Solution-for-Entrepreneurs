import React, { useRef, useState } from "react";
import AppIcon from "../../../src/components/ui/AppIcon";

const ACCEPT = "image/png,image/jpeg,image/webp,application/pdf";
const MAX_BYTES = 8 * 1024 * 1024;

/**
 * IBFT receipt dropzone (bank transfer only).
 * `onUploadProof(file, { transactionReference })` is awaited by the caller.
 */
export default function PaymentProofUpload({
  onUploadProof,
  uploading = false,
  disabled = false,
  submitLabel = "Upload proof",
}) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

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
    if (disabled) return;
    pickFile(e.dataTransfer.files?.[0]);
  };

  const handleUpload = async () => {
    if (!file) return;
    await onUploadProof?.(file, { transactionReference: reference.trim() || undefined });
    setFile(null);
    setReference("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
      <div className="mb-3 flex items-center gap-2">
        <AppIcon name="upload" size="sm" className="text-slate-600" />
        <h4 className="text-sm font-semibold text-slate-900">Bank transfer proof</h4>
      </div>
      <p className="mb-3 text-xs text-slate-500">
        Upload a PNG, JPG, WEBP, or PDF receipt of your transfer. The vendor or admin will verify
        it.
      </p>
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
            : "border-slate-300 bg-white hover:border-slate-400"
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
      <input
        type="text"
        value={reference}
        onChange={(e) => setReference(e.target.value)}
        placeholder="Transaction reference (optional)"
        disabled={disabled}
        className="mt-3 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm disabled:opacity-60"
      />
      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
      <button
        type="button"
        disabled={!file || uploading || disabled}
        onClick={handleUpload}
        className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-full bg-[#0a66c2] text-sm font-semibold text-white hover:bg-[#004182] disabled:opacity-50"
      >
        {uploading ? "Uploading…" : submitLabel}
      </button>
    </div>
  );
}
