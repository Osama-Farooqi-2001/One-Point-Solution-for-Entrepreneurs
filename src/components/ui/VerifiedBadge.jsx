import React from "react";
import AppIcon from "./AppIcon";
import { isEffectivelyVerified } from "../../utils/verificationStatus";

/**
 * Shown only when backend effective status is Verified.
 */
export default function VerifiedBadge({
  user,
  isVerified: isVerifiedProp,
  size = "md",
  className = "",
  showLabel = false,
}) {
  const verified =
    typeof isVerifiedProp === "boolean"
      ? isVerifiedProp
      : isEffectivelyVerified(user);

  if (!verified) return null;

  const sizes = {
    sm: 14,
    md: 18,
    lg: 22,
  };

  return (
    <span
      className={`inline-flex items-center gap-1 shrink-0 ${className}`}
      title="Verified by Upstart admin"
    >
      <AppIcon
        name="badge-check"
        size={sizes[size] ?? sizes.md}
        className="text-emerald-600"
        strokeWidth={2}
      />
      {showLabel && (
        <span className="text-xs font-semibold text-emerald-700">Verified</span>
      )}
    </span>
  );
}
