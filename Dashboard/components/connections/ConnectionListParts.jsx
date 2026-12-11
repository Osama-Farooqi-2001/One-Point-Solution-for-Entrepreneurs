import React from "react";
import UserAvatar from "../../../src/components/ui/UserAvatar";
import VerificationStatusBadge from "../../../src/components/ui/VerificationStatusBadge";

export function EmptyState({ text, action = null }) {
  return (
    <div className="px-6 py-14 text-center">
      <p className="text-sm text-slate-500">{text}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function peerDisplayName(peer) {
  return (
    peer?.userName ||
    peer?.username ||
    peer?.fullName ||
    peer?.displayName ||
    "Member"
  );
}

export function ConnectionRow({ peer, message, badge, onOpen, children }) {
  const name = peerDisplayName(peer);
  const role = peer?.role || "";
  const secondary =
    peer?.userName || peer?.username
      ? peer?.fullName && peer.fullName !== name
        ? peer.fullName
        : null
      : null;

  return (
    <div className="flex min-w-0 flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-4">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
      >
        <UserAvatar
          user={peer}
          name={name}
          role={role}
          size="md"
          shape="circle"
          showVerifiedBadge={false}
        />
        <div className="min-w-0">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <p className="truncate text-[15px] font-semibold text-[#0a66c2] hover:underline">
              {name}
            </p>
            <VerificationStatusBadge user={peer || {}} />
            {badge ? (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                {badge}
              </span>
            ) : null}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {role ? (
              <span className="inline-flex rounded-full bg-[#e8f1fb] px-2 py-0.5 text-[11px] font-semibold capitalize tracking-wide text-[#0a66c2]">
                {role}
              </span>
            ) : null}
            {secondary ? (
              <span className="truncate text-xs text-slate-500">{secondary}</span>
            ) : null}
          </div>
          {message ? (
            <p className="mt-1.5 line-clamp-2 break-words text-sm text-slate-500">
              “{message}”
            </p>
          ) : null}
        </div>
      </button>
      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
        {children}
      </div>
    </div>
  );
}

export function peerFromRequest(request, direction) {
  if (direction === "incoming") {
    return request.requester?.userId ? request.requester : request.recipient;
  }
  return request.recipient?.userId ? request.recipient : request.requester;
}
