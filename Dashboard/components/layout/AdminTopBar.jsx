import React from "react";
import AppIcon from "../../../src/components/ui/AppIcon";
import { YUTA_AVATAR_SRC } from "../yuta/YutaChatDrawer";

/**
 * Sticky top bar: page chrome left · Yuta (separate) · Messages + Notifications cluster.
 */
export default function AdminTopBar({
  unreadNotifications = 0,
  unreadMessages = 0,
  onNavigate,
  onOpenNav,
  showMessages = true,
  showYuta = false,
  onOpenYuta,
}) {
  return (
    <header className="sticky top-0 z-30 flex shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-3 py-2.5 backdrop-blur-md sm:px-5">
      <div className="flex min-w-0 items-center gap-2">
        {onOpenNav ? (
          <button
            type="button"
            onClick={onOpenNav}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700 lg:hidden"
            aria-label="Open navigation"
          >
            <AppIcon name="menu" size="sm" />
          </button>
        ) : (
          <span className="hidden lg:block" />
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {showYuta ? (
          <button
            type="button"
            onClick={() => onOpenYuta?.()}
            className="group inline-flex h-11 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-800 sm:px-3.5"
            aria-label="Open Yuta assistant"
            title="Yuta AI"
          >
            <img
              src={YUTA_AVATAR_SRC}
              alt=""
              className="h-7 w-7 rounded-xl object-cover shadow-sm ring-1 ring-slate-200/80"
            />
            <span className="hidden sm:inline">Yuta</span>
          </button>
        ) : null}

        <div className="inline-flex items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
          {showMessages ? (
            <button
              type="button"
              onClick={() => onNavigate?.("/messages")}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-50 hover:text-blue-700 sm:h-10 sm:w-10"
              aria-label="Messages"
              title="Messages"
            >
              <AppIcon name="message-square" size="sm" />
              {unreadMessages > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-700 px-1 text-[10px] font-bold text-white">
                  {unreadMessages > 9 ? "9+" : unreadMessages}
                </span>
              )}
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => onNavigate?.("/notifications")}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-50 hover:text-blue-700 sm:h-10 sm:w-10"
            aria-label="Notifications"
            title="Notifications"
          >
            <AppIcon name="bell" size="sm" />
            {unreadNotifications > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-700 px-1 text-[10px] font-bold text-white">
                {unreadNotifications > 9 ? "9+" : unreadNotifications}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
