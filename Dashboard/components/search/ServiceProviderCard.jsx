import React from "react";
import BookmarkButton from "../bookmarks/BookmarkButton";
import ConnectionActions from "../connections/ConnectionActions";
import { normalizeRole, ROLES } from "../../constants/roles";
import UserAvatar from "../../../src/components/ui/UserAvatar";
import VerifiedBadge from "../../../src/components/ui/VerifiedBadge";
import AppIcon from "../../../src/components/ui/AppIcon";
import { isUserVerified } from "../../../src/utils/profileUtils";

const ROLE_LABEL = {
  [ROLES.MENTOR]: "Mentor",
  [ROLES.VENDOR]: "Vendor",
  [ROLES.MARKETING]: "Agency",
  [ROLES.COURIER]: "Courier",
  [ROLES.ENTREPRENEUR]: "Entrepreneur",
};

/**
 * Provider search card — matches Discover directory layout.
 */
export default function ServiceProviderCard({
  provider,
  onOpen,
  onMessage,
  layout = "list",
}) {
  const name =
    provider.displayName ?? provider.username ?? provider.name ?? "Provider";
  const rawRole = provider.role ?? provider.targetType ?? "";
  const role = normalizeRole(rawRole || "provider");
  const roleLabel = ROLE_LABEL[role] ?? "Provider";
  const verified = isUserVerified(provider);
  const bioSnippet = String(
    provider.bio ?? provider.tagline ?? provider.headline ?? ""
  ).trim();
  const location =
    provider.city ?? provider.coverageCities ?? provider.location ?? null;
  const targetUserId = provider.id ?? provider.userId ?? provider.UserId;

  const open = () => onOpen?.(provider);
  const message = () => onMessage?.(provider);

  const card = (
    <article className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-slate-300 hover:shadow-md">
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={open}
          className="shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0a66c2]/40"
          aria-label={`View ${name}`}
        >
          <UserAvatar
            user={provider}
            name={name}
            role={role}
            size="md"
            shape="circle"
            showVerifiedBadge={false}
          />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-1">
                <button
                  type="button"
                  onClick={open}
                  className="truncate text-left text-sm font-semibold tracking-tight text-slate-900 hover:text-[#0a66c2]"
                >
                  {name}
                </button>
                {verified ? <VerifiedBadge user={provider} size="sm" /> : null}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex rounded-full bg-[#e8f1fb] px-2 py-px text-[10px] font-semibold text-[#0a66c2]">
                  {roleLabel}
                </span>
                {location ? (
                  <span className="text-[11px] font-medium text-slate-500">
                    {String(location)}
                  </span>
                ) : null}
              </div>
            </div>

            <BookmarkButton
              provider={provider}
              className="!h-7 !w-7 !shrink-0 !rounded-md !border-slate-200 !bg-white !text-slate-400 hover:!border-amber-300 hover:!text-amber-500"
            />
          </div>
        </div>
      </div>

      <p className="mt-2.5 line-clamp-2 text-[13px] leading-snug text-slate-600">
        {bioSnippet || `${roleLabel} on Upstart`}
      </p>

      <div
        className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0 shrink-0">
          <ConnectionActions
            compact
            tone="directory"
            targetUser={{
              userId: targetUserId,
              id: targetUserId,
              fullName: name,
              displayName: name,
              role: rawRole || role,
              isVerified: provider.isVerified ?? verified,
              verificationStatus: provider.verificationStatus,
            }}
          />
        </div>

        <button
          type="button"
          onClick={message}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <AppIcon name="message-square" size="sm" className="!h-3.5 !w-3.5" />
          Message
        </button>

        <button
          type="button"
          onClick={open}
          className="ml-auto inline-flex items-center gap-0.5 text-xs font-semibold text-slate-600 hover:text-[#0a66c2]"
        >
          Profile
          <AppIcon name="chevron-right" size="sm" className="!h-3.5 !w-3.5 opacity-70" />
        </button>
      </div>
    </article>
  );

  // Same compact card for grid and list so mentor/vendor search matches Discover.
  if (layout === "list") {
    return <div className="px-1 py-1 sm:px-0">{card}</div>;
  }

  return card;
}
