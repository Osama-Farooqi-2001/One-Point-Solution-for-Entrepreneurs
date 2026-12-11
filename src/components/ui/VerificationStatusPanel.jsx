import React from "react";
import VerificationStatusBadge from "./VerificationStatusBadge";
import {
  resolveVerificationStatus,
  verificationStatusExplanation,
  VERIFICATION_STATUS,
} from "../../utils/verificationStatus";

/**
 * Profile-facing verification summary (Verified / Rejected / Unverified).
 */
export default function VerificationStatusPanel({
  user,
  onContinueVerification,
  showRejectionReason = true,
  showExplanation = true,
}) {
  const status = resolveVerificationStatus(user || {});
  const reason =
    user?.rejectionReason ??
    user?.lastRejectionReason ??
    user?.rejectReason ??
    null;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Verification status
          </p>
          <div className="mt-2">
            <VerificationStatusBadge status={status} />
          </div>
        </div>
        {status === VERIFICATION_STATUS.UNVERIFIED && onContinueVerification && (
          <button
            type="button"
            onClick={onContinueVerification}
            className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Continue verification
          </button>
        )}
        {status === VERIFICATION_STATUS.REJECTED && onContinueVerification && (
          <button
            type="button"
            onClick={onContinueVerification}
            className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Resubmit documents
          </button>
        )}
      </div>
      {showExplanation ? (
        <p className="mt-3 text-sm text-slate-600">
          {verificationStatusExplanation(status)}
        </p>
      ) : null}
      {showRejectionReason &&
        status === VERIFICATION_STATUS.REJECTED &&
        reason && (
          <div className="mt-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-800">
            <span className="font-semibold">Rejection reason: </span>
            {reason}
          </div>
        )}
    </div>
  );
}
