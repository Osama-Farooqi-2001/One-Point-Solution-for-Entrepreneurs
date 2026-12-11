import React from "react";
import UserAvatar from "../../../src/components/ui/UserAvatar";
import { normalizeRole, ROLES } from "../../constants/roles";

const ROLE_LABEL = {
  [ROLES.MENTOR]: "Mentor",
  [ROLES.VENDOR]: "Vendor",
  [ROLES.MARKETING]: "Agency",
  [ROLES.COURIER]: "Courier",
  [ROLES.ENTREPRENEUR]: "Entrepreneur",
};

/**
 * Compact Discover-style card for Yuta provider matches.
 * Avatar left; name, niche, bio (+ optional price) right. Whole card opens profile.
 */
export default function YutaMatchCard({ match, onOpen }) {
  const userId = match?.userId ?? match?.recordId ?? match?.id;
  const name =
    match?.displayName ?? match?.title ?? match?.name ?? "Provider";
  const role = normalizeRole(match?.role || "provider");
  const roleLabel = ROLE_LABEL[role] ?? "Provider";
  const niche = String(match?.niche ?? "").trim();
  const bio = String(match?.bio ?? match?.summary ?? "").trim();
  const price = match?.startingPrice;
  const currency = match?.currency || "PKR";
  const packagesSummary = String(match?.packagesSummary ?? "").trim();

  const user = {
    id: userId,
    userId,
    displayName: name,
    role: match?.role,
    profileImageUrl: match?.profileImageUrl,
    bio,
  };

  return (
    <button
      type="button"
      onClick={() => userId && onOpen?.(userId, match)}
      className="flex w-full items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:border-[#0a66c2]/40 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0a66c2]/40"
      aria-label={`View profile of ${name}`}
    >
      <UserAvatar
        user={user}
        name={name}
        role={role}
        size="md"
        shape="circle"
        showVerifiedBadge={false}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold tracking-tight text-slate-900">
          {name}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex rounded-full bg-[#e8f1fb] px-2 py-px text-[10px] font-semibold text-[#0a66c2]">
            {roleLabel}
          </span>
          {niche ? (
            <span className="truncate text-[11px] font-medium text-slate-500">
              {niche}
            </span>
          ) : null}
        </div>
        <p className="mt-1.5 line-clamp-2 text-[12px] leading-snug text-slate-600">
          {bio || `${roleLabel} on Upstart`}
        </p>
        {price != null && price !== "" ? (
          <p className="mt-1 text-[11px] font-semibold text-slate-800">
            From {Number(price).toLocaleString()} {currency}
          </p>
        ) : packagesSummary ? (
          <p className="mt-1 text-[11px] font-semibold text-slate-800">
            {packagesSummary}
          </p>
        ) : null}
      </div>
    </button>
  );
}
