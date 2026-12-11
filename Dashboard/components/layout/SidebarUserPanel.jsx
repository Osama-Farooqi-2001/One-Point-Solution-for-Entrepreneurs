import React from "react";
import AppIcon from "../../../src/components/ui/AppIcon";
import UserAvatar from "../../../src/components/ui/UserAvatar";
import { formatDashboardRoleLabel } from "../../../src/utils/dashboardUtils";

export default function SidebarUserPanel({
  username,
  role,
  isSuperAdmin,
  roleLoading,
  profileImageUrl = "",
  onLogout,
  tone = "dark",
  collapsed = false,
}) {
  const isLight = tone === "light";
  const roleLabel = isSuperAdmin
    ? "Super Admin"
    : roleLoading
      ? "…"
      : formatDashboardRoleLabel(role) || "Admin";

  const avatarUser = {
    username,
    role,
    profileImageUrl,
    avatarUrl: profileImageUrl,
  };

  if (collapsed) {
    return (
      <div
        className={`mt-auto flex flex-col items-center gap-2 border-t px-2 py-3 ${
          isLight ? "border-slate-200" : "border-slate-700"
        }`}
      >
        <div title={`${username} · ${roleLabel}`}>
          <UserAvatar
            user={avatarUser}
            name={username}
            role={role}
            imageUrl={profileImageUrl}
            size="sm"
            shape="rounded"
            showVerifiedBadge={false}
            className="[&>div]:!rounded-xl [&>div]:!border-slate-200"
          />
        </div>
        <button
          type="button"
          onClick={onLogout}
          title="Logout"
          className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition ${
            isLight
              ? "border border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:text-rose-600"
              : "bg-slate-800 text-slate-200 hover:bg-rose-500 hover:text-white"
          }`}
          aria-label="Logout"
        >
          <AppIcon name="log-out" size="sm" />
        </button>
      </div>
    );
  }

  if (isLight) {
    return (
      <div className="mt-auto border-t border-slate-200 px-3 py-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="flex items-center gap-3">
            <UserAvatar
              user={avatarUser}
              name={username}
              role={role}
              imageUrl={profileImageUrl}
              size="sm"
              shape="rounded"
              showVerifiedBadge={false}
              className="[&>div]:!h-10 [&>div]:!w-10 [&>div]:!rounded-xl"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{username}</p>
              <p className="truncate text-xs text-slate-500">
                {roleLoading ? (
                  <span className="italic text-slate-400">fetching…</span>
                ) : (
                  roleLabel
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <AppIcon name="log-out" size="xs" className="text-white" />
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-slate-700 px-6 py-5">
      <div className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-500">Your Access</div>
      <div className="rounded-3xl bg-slate-800 p-4">
        <div className="mb-3 flex items-center gap-3">
          <UserAvatar
            user={avatarUser}
            name={username}
            role={role}
            imageUrl={profileImageUrl}
            size="sm"
            shape="rounded"
            showVerifiedBadge={false}
            className="[&>div]:!rounded-xl"
          />
          <div className="min-w-0">
            <p className="text-sm text-slate-300">{isSuperAdmin ? "Super Admin" : "User"}</p>
            <p className="truncate font-semibold text-white">{username}</p>
          </div>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Role:{" "}
          {roleLoading ? (
            <span className="italic text-slate-500">fetching...</span>
          ) : (
            <span className="font-semibold text-white">{formatDashboardRoleLabel(role)}</span>
          )}
        </p>
      </div>
      <button
        type="button"
        onClick={onLogout}
        className="mt-5 w-full rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-600"
      >
        Logout
      </button>
    </div>
  );
}
