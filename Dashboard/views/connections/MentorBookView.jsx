import React, { useEffect, useMemo, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import RescheduleSessionModal from "../../components/bookings/RescheduleSessionModal";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import {
  cancelBooking,
  fetchMyBookings,
  setBookingMeetingLink,
} from "../../../src/api/bookingsApi";
import { normalizeRole, ROLES } from "../../constants/roles";
import { VIEW_KEYS } from "../../constants/views";
import { useToast } from "../../../src/components/ui/ToastProvider";

function statusLabel(status) {
  const s = String(status || "").toLowerCase();
  if (s === "pendingpayment" || s === "pending_payment") return "Awaiting payment";
  if (s === "confirmed" || s === "pending") return "Confirmed";
  if (s === "cancelled" || s === "canceled") return "Cancelled";
  if (s === "completed") return "Completed";
  return status || "Scheduled";
}

function statusClass(status) {
  const s = String(status || "").toLowerCase();
  if (s === "pendingpayment" || s === "pending_payment") {
    return "bg-amber-50 text-amber-800 ring-amber-200";
  }
  if (s === "cancelled" || s === "canceled") {
    return "bg-red-50 text-red-700 ring-red-200";
  }
  if (s === "completed") return "bg-slate-100 text-slate-700 ring-slate-200";
  return "bg-emerald-50 text-emerald-800 ring-emerald-200";
}

function sessionWhenLabel(booking) {
  const date = booking.localDate || booking.date || "";
  const time = booking.localTime || booking.time || "";
  if (!date && !time) return "Schedule TBD";
  if (!time) return date;
  return `${date} · ${time}${booking.localTime ? " PKT" : ""}`;
}

function peerName(booking, peerLabel) {
  return (
    booking.counterpartName ||
    booking.mentorName ||
    booking.counterpartUserName ||
    peerLabel
  );
}

/** Expandable upcoming session row (accordion item). */
function UpcomingSessionAccordion({
  booking,
  peerLabel,
  onCancel,
  onReschedule,
  onOpenOrder,
  onMeetingLinkSaved,
  cancellingId,
  defaultOpen = false,
}) {
  const { showToast } = useToast();
  const busy = cancellingId === booking.id;
  const [linkDraft, setLinkDraft] = useState(booking.meetingUrl || "");
  const [savingLink, setSavingLink] = useState(false);

  useEffect(() => {
    setLinkDraft(booking.meetingUrl || "");
  }, [booking.id, booking.meetingUrl]);

  const saveMeetingLink = async () => {
    if (!booking?.id || savingLink) return;
    setSavingLink(true);
    try {
      const updated = await setBookingMeetingLink(booking.id, linkDraft.trim());
      onMeetingLinkSaved?.(updated);
      showToast(updated.meetingUrl ? "Meeting link saved." : "Meeting link cleared.");
    } catch (err) {
      showToast(err?.message || "Unable to save meeting link.", { tone: "error" });
    } finally {
      setSavingLink(false);
    }
  };

  return (
    <details
      className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm open:shadow-md"
      open={defaultOpen ? true : undefined}
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 marker:content-none [&::-webkit-details-marker]:hidden">
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition group-open:rotate-180"
          aria-hidden
        >
          <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-slate-900">
            {peerName(booking, peerLabel)}
          </p>
          <p className="truncate text-sm text-slate-600">{sessionWhenLabel(booking)}</p>
        </div>
        <span
          className={`inline-flex shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ${statusClass(
            booking.status
          )}`}
        >
          {statusLabel(booking.status)}
        </span>
      </summary>
      <div className="border-t border-slate-100 px-4 py-3">
        {booking.amount != null && Number(booking.amount) > 0 ? (
          <p className="text-xs font-medium text-[#0a66c2]">
            PKR {Number(booking.amount).toLocaleString("en-PK")}
            {booking.paymentMethod ? ` · ${booking.paymentMethod}` : ""}
          </p>
        ) : null}
        {booking.notes ? (
          <p className="mt-2 whitespace-pre-wrap text-xs text-slate-500">{booking.notes}</p>
        ) : null}

        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Meeting link
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            Paste a Google Meet, Zoom, or other join URL for this session.
          </p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="url"
              value={linkDraft}
              onChange={(e) => setLinkDraft(e.target.value)}
              placeholder="https://meet.google.com/…"
              className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0a66c2] focus:outline-none focus:ring-1 focus:ring-[#0a66c2]"
            />
            <button
              type="button"
              disabled={savingLink || busy}
              onClick={saveMeetingLink}
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-[#0a66c2] px-3.5 text-xs font-semibold text-white transition hover:bg-[#004182] disabled:opacity-50"
            >
              {savingLink ? "Saving…" : booking.meetingUrl ? "Update link" : "Share link"}
            </button>
          </div>
          {booking.meetingUrl ? (
            <a
              href={booking.meetingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex h-9 items-center rounded-full border border-emerald-200 bg-emerald-50 px-3.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              Join meeting
            </a>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {booking.orderId ? (
            <button
              type="button"
              onClick={() => onOpenOrder?.(booking.orderId)}
              className="rounded-full border border-[#0a66c2]/30 bg-[#e8f1fb] px-3 py-1.5 text-xs font-semibold text-[#0a66c2] hover:bg-[#0a66c2] hover:text-white"
            >
              {/pendingpayment/i.test(String(booking.status))
                ? "Complete payment"
                : "View order"}
            </button>
          ) : null}
          {booking.canReschedule ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => onReschedule?.(booking)}
              className="rounded-full border border-[#0a66c2]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#0a66c2] hover:bg-[#e8f1fb] disabled:opacity-50"
            >
              Reschedule
            </button>
          ) : null}
          {booking.canCancel ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => onCancel?.(booking)}
              className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              {busy ? "Cancelling…" : "Cancel"}
            </button>
          ) : null}
        </div>
      </div>
    </details>
  );
}

/** Past / cancelled — grey, read-only (no actions). */
function PastSessionRow({ booking, peerLabel }) {
  const cancelled = /cancelled|canceled/i.test(String(booking.status || ""));
  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-slate-500 opacity-90">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-600">
            {peerName(booking, peerLabel)}
          </p>
          <p className="mt-0.5 text-sm text-slate-500">{sessionWhenLabel(booking)}</p>
        </div>
        <span className="inline-flex shrink-0 rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 ring-1 ring-inset ring-slate-300">
          {cancelled ? "Cancelled" : statusLabel(booking.status)}
        </span>
      </div>
      {booking.amount != null && Number(booking.amount) > 0 ? (
        <p className="mt-1 text-xs text-slate-400">
          PKR {Number(booking.amount).toLocaleString("en-PK")}
          {booking.paymentMethod ? ` · ${booking.paymentMethod}` : ""}
        </p>
      ) : null}
      {booking.notes ? (
        <p className="mt-2 line-clamp-2 text-xs text-slate-400">{booking.notes}</p>
      ) : null}
    </div>
  );
}

/**
 * Mentor: manage incoming/upcoming sessions.
 * Entrepreneurs book from Mentor Hub — this route redirects them there.
 */
export default function MentorBookView({
  navigateToView,
  currentUserRole,
}) {
  const { showToast } = useToast();
  const role = normalizeRole(
    currentUserRole || localStorage.getItem("role") || ""
  );
  const isMentor = role === ROLES.MENTOR;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);

  const refresh = () =>
    fetchMyBookings()
      .then((rows) => {
        setBookings(rows);
        setLoadError("");
      })
      .catch((err) => {
        setBookings([]);
        setLoadError(err?.message || "Unable to load sessions.");
      });

  useEffect(() => {
    if (!isMentor) {
      navigateToView?.(VIEW_KEYS.MENTOR_HUB);
      return;
    }
    setLoading(true);
    refresh().finally(() => setLoading(false));
  }, [isMentor, navigateToView]);

  const handleCancel = async (booking) => {
    if (!booking?.id || !booking.canCancel) return;
    const ok = window.confirm(
      "Cancel this mentoring session? The slot will be released."
    );
    if (!ok) return;
    setCancellingId(booking.id);
    try {
      await cancelBooking(booking.id, { reason: "Cancelled by user" });
      showToast("Session cancelled.");
      await refresh();
    } catch (err) {
      showToast(err?.message || "Unable to cancel session.", { tone: "error" });
    } finally {
      setCancellingId(null);
    }
  };

  const { upcoming, past } = useMemo(() => {
    const now = Date.now();
    const upcomingRows = [];
    const pastRows = [];
    bookings.forEach((b) => {
      const when = b.scheduledAt ? new Date(b.scheduledAt).getTime() : 0;
      const cancelled = /cancelled|canceled/i.test(String(b.status || ""));
      const completed = /completed|expired|rejected/i.test(String(b.status || ""));
      if (!cancelled && !completed && when >= now) upcomingRows.push(b);
      else pastRows.push(b);
    });
    upcomingRows.sort(
      (a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)
    );
    pastRows.sort(
      (a, b) => new Date(b.scheduledAt) - new Date(a.scheduledAt)
    );
    return { upcoming: upcomingRows, past: pastRows };
  }, [bookings]);

  const renderLists = (peerLabel) => (
    <div className="space-y-6">
      <section>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Upcoming ({upcoming.length})
        </h3>
        {upcoming.length === 0 ? (
          <p className="text-sm text-slate-500">No upcoming sessions.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {upcoming.map((booking, index) => (
              <UpcomingSessionAccordion
                key={booking.id}
                booking={booking}
                peerLabel={peerLabel}
                cancellingId={cancellingId}
                defaultOpen={index === 0}
                onCancel={handleCancel}
                onReschedule={setRescheduleTarget}
                onMeetingLinkSaved={(updated) => {
                  setBookings((prev) =>
                    prev.map((b) =>
                      String(b.id) === String(updated.id) ? { ...b, ...updated } : b
                    )
                  );
                }}
                onOpenOrder={(orderId) =>
                  navigateToView?.(VIEW_KEYS.ORDER_DETAILS, { orderId })
                }
              />
            ))}
          </div>
        )}
      </section>

      <div className="relative py-2" role="separator" aria-label="Past and cancelled sessions">
        <div className="absolute inset-0 flex items-center" aria-hidden>
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Past &amp; cancelled
          </span>
        </div>
      </div>

      <section aria-label="Past and cancelled sessions">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
          History ({past.length})
        </h3>
        {past.length === 0 ? (
          <p className="text-sm text-slate-400">No past or cancelled sessions yet.</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {past.map((booking) => (
              <PastSessionRow
                key={booking.id}
                booking={booking}
                peerLabel={peerLabel}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );

  if (!isMentor) {
    return <LoadingInline label="Opening Mentor Hub…" />;
  }

  return (
    <>
      <PageHeader
        title="My Sessions"
        icon="calendar"
        subtitle=""
      />
      {loading ? (
        <LoadingInline label="Loading sessions…" />
      ) : loadError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError}
        </div>
      ) : (
        renderLists("Entrepreneur session")
      )}

      <RescheduleSessionModal
        open={Boolean(rescheduleTarget)}
        booking={rescheduleTarget}
        onClose={() => setRescheduleTarget(null)}
        onRescheduled={async () => {
          showToast(
            "Session rescheduled. Mentor, entrepreneur, and admin have been emailed."
          );
          setRescheduleTarget(null);
          await refresh();
        }}
      />
    </>
  );
}
