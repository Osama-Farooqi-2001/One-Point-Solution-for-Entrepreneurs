import React, { useMemo, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import AppIcon from "../../../src/components/ui/AppIcon";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import NotificationDetailModal from "../../components/notifications/NotificationDetailModal";
import { useNotifications } from "../../hooks/useNotifications";
import { summarizeNotificationBody } from "../../utils/notificationFormat";

const FILTERS = [
  { id: "all", label: "All", icon: "bell" },
  { id: "unread", label: "Unread", icon: "mail" },
  { id: "read", label: "Read", icon: "circle-check" },
];

function formatRelativeTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return date.toLocaleString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function startOfLocalDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dayKey(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "unknown";
  const d = startOfLocalDay(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDayLabel(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "Earlier";

  const today = startOfLocalDay(new Date());
  const target = startOfLocalDay(date);
  const diffDays = Math.round((today.getTime() - target.getTime()) / 86400000);

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";

  return date.toLocaleDateString("en-PK", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: today.getFullYear() === date.getFullYear() ? undefined : "numeric",
  });
}

/** Group newest-first notifications into day sections. */
function groupNotificationsByDay(list) {
  const groups = [];
  const indexByKey = new Map();

  for (const item of list) {
    const key = dayKey(item.createdAt);
    let group = indexByKey.get(key);
    if (!group) {
      group = {
        key,
        label: formatDayLabel(item.createdAt),
        items: [],
      };
      indexByKey.set(key, group);
      groups.push(group);
    }
    group.items.push(item);
  }

  return groups;
}

function notificationIcon(notification) {
  const haystack = [
    notification?.type,
    notification?.notificationType,
    notification?.title,
    notification?.subject,
    notification?.message,
    notification?.body,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (/order|payment|invoice|refund/.test(haystack)) return "package";
  if (/verif|profile|approve|reject/.test(haystack)) return "badge-check";
  if (/book|session|mentor|meeting/.test(haystack)) return "calendar";
  if (/connect|connection/.test(haystack)) return "users";
  if (/message|chat/.test(haystack)) return "message-square";
  return "bell";
}

function notificationAccent(notification) {
  const haystack = [
    notification?.type,
    notification?.notificationType,
    notification?.title,
    notification?.subject,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (/cancel|reject|fail|error/.test(haystack)) {
    return {
      ring: "ring-red-100",
      iconBg: "bg-red-50 text-red-600",
      bar: "bg-red-500",
      badge: "bg-red-50 text-red-700 ring-red-200",
    };
  }
  if (/verif|approve|paid|success|accept/.test(haystack)) {
    return {
      ring: "ring-emerald-100",
      iconBg: "bg-emerald-50 text-emerald-700",
      bar: "bg-emerald-500",
      badge: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    };
  }
  if (/order|payment|book|session/.test(haystack)) {
    return {
      ring: "ring-[#d6e6f7]",
      iconBg: "bg-[#e8f1fb] text-[#0a66c2]",
      bar: "bg-[#0a66c2]",
      badge: "bg-[#e8f1fb] text-[#0a66c2] ring-[#c9daf0]",
    };
  }
  return {
    ring: "ring-slate-100",
    iconBg: "bg-slate-100 text-slate-600",
    bar: "bg-slate-400",
    badge: "bg-slate-100 text-slate-600 ring-slate-200",
  };
}

function typeLabel(notification) {
  const raw = notification?.type ?? notification?.notificationType ?? "";
  const cleaned = String(raw).trim();
  if (!cleaned) return "Update";
  return cleaned
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function NotificationsListView({ onNavigate }) {
  const { items, unreadCount, loading, selected, openNotification, closeNotification, refresh } =
    useNotifications();
  const [filter, setFilter] = useState("all");
  const [refreshing, setRefreshing] = useState(false);

  const counts = useMemo(() => {
    const unread = items.filter((n) => !n.isRead).length;
    const read = items.length - unread;
    return { all: items.length, unread, read };
  }, [items]);

  const filtered = useMemo(() => {
    if (filter === "unread") return items.filter((n) => !n.isRead);
    if (filter === "read") return items.filter((n) => n.isRead);
    return items;
  }, [items, filter]);

  const dayGroups = useMemo(() => groupNotificationsByDay(filtered), [filtered]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Notifications"
        icon="bell"
        subtitle=""
      />

      <div className="mb-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-[linear-gradient(135deg,#f8fbff_0%,#ffffff_55%)] px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">Filters</p>
            <p className="text-xs text-slate-500">
              {unreadCount > 0
                ? `${unreadCount} unread · ${counts.all} total`
                : `${counts.all} notification${counts.all === 1 ? "" : "s"}`}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || refreshing}
            title="Refresh"
            aria-label="Refresh"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-[#0a66c2]/40 hover:text-[#0a66c2] disabled:opacity-50"
          >
            <AppIcon
              name="refresh-cw"
              size="sm"
              className={`!h-3.5 !w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 p-3 sm:p-4" role="tablist" aria-label="Notification filters">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            const count = counts[f.id] ?? 0;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-[#0a66c2] text-white shadow-sm shadow-[#0a66c2]/25"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-900"
                }`}
              >
                <AppIcon name={f.icon} size="sm" className="!h-3.5 !w-3.5" />
                {f.label}
                <span
                  className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                    active ? "bg-white/20 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <LoadingInline label="Loading notifications…" />
      ) : filtered.length === 0 ? (
        <div className="overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-white shadow-sm">
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8f1fb] text-[#0a66c2]">
              <AppIcon name="bell" size="lg" />
            </span>
            <p className="text-base font-semibold text-slate-900">
              {filter === "unread"
                ? "You're all caught up"
                : filter === "read"
                  ? "No read notifications"
                  : "No notifications yet"}
            </p>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              {filter === "all"
                ? "Updates about orders, bookings, and account activity will show up here."
                : "Try another filter or refresh to check for new updates."}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {dayGroups.map((group) => (
            <section key={group.key} aria-labelledby={`notif-day-${group.key}`}>
              <div className="mb-3 flex items-center gap-3">
                <h3
                  id={`notif-day-${group.key}`}
                  className="shrink-0 text-xs font-bold uppercase tracking-[0.08em] text-slate-500"
                >
                  {group.label}
                </h3>
                <div className="h-px flex-1 bg-slate-200" aria-hidden />
              </div>

              <ul className="space-y-3">
                {group.items.map((notification) => {
                  const accent = notificationAccent(notification);
                  const icon = notificationIcon(notification);
                  const title =
                    notification.title ?? notification.subject ?? "Notification";
                  const body = summarizeNotificationBody(
                    notification.message ??
                      notification.body ??
                      notification.content ??
                      "",
                    notification.title ?? notification.subject ?? ""
                  );
                  const unread = !notification.isRead;

                  return (
                    <li key={notification.id}>
                      <button
                        type="button"
                        onClick={() => openNotification(notification)}
                        className={`group relative flex w-full overflow-hidden rounded-2xl border text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                          unread
                            ? "border-[#c9daf0] bg-white ring-1 ring-[#e8f1fb]"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <span
                          className={`absolute inset-y-0 left-0 w-1 ${
                            unread ? accent.bar : "bg-slate-200"
                          }`}
                          aria-hidden
                        />

                        <div className="flex w-full items-start gap-3.5 px-4 py-4 pl-5 sm:px-5 sm:py-4 sm:pl-6">
                          <span
                            className={`mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${accent.iconBg} ring-1 ${accent.ring}`}
                          >
                            <AppIcon name={icon} size="md" />
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${accent.badge}`}
                              >
                                {typeLabel(notification)}
                              </span>
                              {unread ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#0a66c2] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                  New
                                </span>
                              ) : (
                                <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                  Read
                                </span>
                              )}
                            </div>

                            <p
                              className={`mt-1.5 text-[15px] leading-snug ${
                                unread
                                  ? "font-semibold text-slate-950"
                                  : "font-medium text-slate-800"
                              }`}
                            >
                              {title}
                            </p>
                            {body ? (
                              <p className="mt-1 line-clamp-1 text-sm leading-relaxed text-slate-600">
                                {body}
                              </p>
                            ) : null}

                            <div className="mt-2.5 flex items-center gap-1 text-xs text-slate-400">
                              <AppIcon name="clock" size="sm" className="!h-3 !w-3" />
                              {formatRelativeTime(notification.createdAt)}
                            </div>
                          </div>

                          <AppIcon
                            name="chevron-right"
                            size="sm"
                            className="mt-3 shrink-0 text-slate-300 transition group-hover:text-[#0a66c2]"
                          />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      <NotificationDetailModal
        notification={selected}
        onClose={closeNotification}
        onNavigate={onNavigate}
      />
    </>
  );
}
