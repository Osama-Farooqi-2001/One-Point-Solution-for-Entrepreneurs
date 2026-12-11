import React from "react";
import SearchableSelect from "../../../src/components/ui/SearchableSelect";
import AppIcon from "../../../src/components/ui/AppIcon";

export const BANK_LOCK_KEY = "upstart:bank-locked";

const inputClass =
  "w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

export function isBankComplete(form) {
  return ["accountTitle", "bankName", "accountNumber", "iban"].every((k) =>
    String(form?.[k] ?? "").trim()
  );
}

export function readBankLockFlag() {
  try {
    return localStorage.getItem(BANK_LOCK_KEY) === "true";
  } catch {
    return false;
  }
}

export function writeBankLockFlag() {
  try {
    localStorage.setItem(BANK_LOCK_KEY, "true");
  } catch {
    /* storage unavailable */
  }
}

function ReadOnlyField({ label, value, mono = false }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-slate-900">{label}</p>
      <p
        className={`rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-800 ${
          mono ? "font-mono" : ""
        }`}
      >
        {value || "—"}
      </p>
    </div>
  );
}

/**
 * Presentational bank form. When `locked`, renders read-only values with a notice
 * (bank cannot be changed after the first successful save). The searchable bank
 * select is only used while unlocked.
 */
export default function BankDetailsForm({
  form,
  bankOptions = [],
  fieldErrors = {},
  locked = false,
  saving = false,
  error = "",
  success = "",
  onChange,
  onBankChange,
  onSubmit,
}) {
  if (locked) {
    return (
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-900">
          <AppIcon name="lock" size="sm" className="mt-0.5" />
          <p>
            Your bank details are locked after the first save to protect payouts. Contact support if
            they need to be changed.
          </p>
        </div>
        <ReadOnlyField label="Account title" value={form.accountTitle} />
        <ReadOnlyField label="Bank name" value={form.bankName} />
        <ReadOnlyField label="Account number" value={form.accountNumber} mono />
        <ReadOnlyField label="IBAN" value={form.iban} mono />
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <p className="text-sm text-slate-500">
        Payout details are private and never shown on your public profile.
      </p>
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        Double-check your details — they will be locked after you save.
      </p>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-900">
          Account title <span className="text-red-500">*</span>
        </label>
        <input
          name="accountTitle"
          value={form.accountTitle}
          onChange={onChange}
          className={inputClass}
          aria-invalid={Boolean(fieldErrors.accountTitle)}
        />
        {fieldErrors.accountTitle && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.accountTitle}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-900">
          Bank name <span className="text-red-500">*</span>
        </label>
        <SearchableSelect
          value={form.bankName}
          options={bankOptions}
          onChange={onBankChange}
          placeholder="Search and select a bank"
          error={Boolean(fieldErrors.bankName)}
          disabled={saving}
        />
        {fieldErrors.bankName && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.bankName}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-900">
          Account number <span className="text-red-500">*</span>
        </label>
        <input
          name="accountNumber"
          value={form.accountNumber}
          onChange={onChange}
          className={inputClass}
          aria-invalid={Boolean(fieldErrors.accountNumber)}
        />
        {fieldErrors.accountNumber && (
          <p className="mt-1 text-xs text-red-600">{fieldErrors.accountNumber}</p>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-900">
          IBAN <span className="text-red-500">*</span>
        </label>
        <input
          name="iban"
          value={form.iban}
          onChange={onChange}
          className={inputClass}
          aria-invalid={Boolean(fieldErrors.iban)}
        />
        {fieldErrors.iban && <p className="mt-1 text-xs text-red-600">{fieldErrors.iban}</p>}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-emerald-700">{success}</p>}

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save bank details"}
      </button>
    </form>
  );
}
