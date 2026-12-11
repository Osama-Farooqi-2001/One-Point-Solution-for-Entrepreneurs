import React, { useState } from "react";
import AppIcon from "../../../src/components/ui/AppIcon";
import { CANCEL_REASONS } from "../../../src/api/ordersApi";

export default function CancelOrderModal({
  open,
  orderId,
  onClose,
  onConfirm,
  submitting = false,
}) {
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason) {
      setError("Please select a cancellation reason.");
      return;
    }
    if (reason === "Other" && !notes.trim()) {
      setError("Please describe your reason.");
      return;
    }
    setError("");
    onConfirm?.({ reason, notes: notes.trim() });
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/45"
        aria-label="Close"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-order-title"
        className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 id="cancel-order-title" className="text-lg font-semibold text-slate-900">
              Cancel order
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Order <span className="font-mono font-semibold text-slate-700">{orderId}</span> will
              be cancelled. Platform notifications and an audit log entry will be created.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <AppIcon name="x" size="sm" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Cancellation reason
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800"
            >
              <option value="">Select a reason…</option>
              {CANCEL_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            Additional details
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Optional notes for support and audit trail…"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
            />
          </label>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-10 rounded-full border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Keep order
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-10 rounded-full bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50"
            >
              {submitting ? "Cancelling…" : "Confirm cancellation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
