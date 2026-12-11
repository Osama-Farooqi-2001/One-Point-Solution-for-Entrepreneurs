import React from "react";
import AppIcon from "./AppIcon";
import {
  resolveVerificationStatus,
  verificationBadgeClasses,
  VERIFICATION_STATUS,
} from "../../utils/verificationStatus";

/**
 * Displays backend VerificationStatus: Verified | Rejected | Unverified.
 */
export default function VerificationStatusBadge({
  user,
  status: statusProp,
  showIcon = true,
  className = "",
}) {
  const status = statusProp || resolveVerificationStatus(user || {});
  const icon =
    status === VERIFICATION_STATUS.VERIFIED
      ? "badge-check"
      : status === VERIFICATION_STATUS.REJECTED
        ? "x"
        : "shield";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${verificationBadgeClasses(
        status
      )} ${className}`}
    >
      {showIcon && <AppIcon name={icon} size="xs" />}
      {status}
    </span>
  );
}
