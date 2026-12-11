import React, { useCallback, useEffect, useRef, useState } from "react";
import UserAvatar from "../../../src/components/ui/UserAvatar";
import VerifiedBadge from "../../../src/components/ui/VerifiedBadge";
import AppIcon from "../../../src/components/ui/AppIcon";
import ConnectionActions from "../connections/ConnectionActions";
import BookmarkButton from "../bookmarks/BookmarkButton";
import ConnectWarningDialog from "../connections/ConnectWarningDialog";
import ConnectIntroDialog from "../connections/ConnectIntroDialog";
import { normalizeRole, ROLES } from "../../constants/roles";
import { isUserVerified } from "../../../src/utils/profileUtils";
import { isEffectivelyVerified } from "../../../src/utils/verificationStatus";
import { useToast } from "../../../src/components/ui/ToastProvider";
import {
  acceptConnectionRequest,
  cancelConnectionRequest,
  declineConnectionRequest,
  fetchConnectionStatus,
  getConnectionApiMessage,
  revokeConnection,
  sendConnectionRequest,
} from "../../../src/api/connectionsApi";
import {
  CONNECTION_DIRECTION,
  CONNECTION_STATUS,
  canInitiateConnection,
  getCurrentUserId,
  normalizeConnectionStatus,
} from "../../../src/utils/connectionRules";

const ROLE_LABEL = {
  [ROLES.ENTREPRENEUR]: "Entrepreneur",
  [ROLES.MENTOR]: "Mentor",
  [ROLES.VENDOR]: "Vendor",
  [ROLES.MARKETING]: "Agency",
  [ROLES.COURIER]: "Courier",
  [ROLES.ADMIN]: "Admin",
  [ROLES.USER]: "Entrepreneur",
};

/**
 * Discover: Connect / Message / Profile.
 * Book 1-on-1 (onBook): Book Session + ⋯ menu (Connect / Message / Revoke).
 */
export default function UserDirectoryCard({
  user,
  onViewProfile,
  onBook,
  onMessage,
  connectionStatus = null,
}) {
  const bookingLayout = typeof onBook === "function";
  const name =
    user.displayName ?? user.username ?? user.fullName ?? user.name ?? "User";
  const role = normalizeRole(user.role ?? "user");
  const roleLabel = ROLE_LABEL[role] ?? "Member";
  const verified = isUserVerified(user);
  const targetUserId = user.id ?? user.userId ?? user.UserId;
  const bio = String(user.bio ?? user.headline ?? user.tagline ?? "").trim();
  const location = user.city ?? user.location ?? user.coverageCities ?? null;
  const isConnected =
    connectionStatus?.isConnected || connectionStatus?.connected;

  return (
    <article className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-slate-300 hover:shadow-md">
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={() => onViewProfile?.(user)}
          className="shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0a66c2]/40"
          aria-label={`View ${name}`}
        >
          <UserAvatar
            user={user}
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
                  onClick={() => onViewProfile?.(user)}
                  className="truncate text-left text-sm font-semibold tracking-tight text-slate-900 hover:text-[#0a66c2]"
                >
                  {name}
                </button>
                {verified ? <VerifiedBadge user={user} size="sm" /> : null}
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
              provider={{
                id: targetUserId,
                userId: targetUserId,
                displayName: name,
                fullName: name,
                role: user.role ?? role,
                ...user,
              }}
              className="!h-7 !w-7 !shrink-0 !rounded-md !border-slate-200 !bg-white !text-slate-400 hover:!border-amber-300 hover:!text-amber-500"
            />
          </div>
        </div>
      </div>

      <p className="mt-2.5 line-clamp-2 text-[13px] leading-snug text-slate-600">
        {bio || "No bio yet"}
      </p>

      {bookingLayout ? (
        <BookingCardActions
          user={user}
          name={name}
          role={role}
          verified={verified}
          targetUserId={targetUserId}
          connectionStatus={connectionStatus}
          onBook={onBook}
          onMessage={onMessage}
          onViewProfile={onViewProfile}
        />
      ) : (
        <div
          className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="min-w-0 shrink-0">
            <ConnectionActions
              compact
              tone="directory"
              lazyStatus={!connectionStatus}
              initialStatus={connectionStatus}
              targetUser={{
                userId: targetUserId,
                id: targetUserId,
                fullName: name,
                displayName: name,
                role: user.role ?? role,
                isVerified: user.isVerified ?? verified,
                verificationStatus: user.verificationStatus,
              }}
            />
          </div>

          {isConnected ? (
            <button
              type="button"
              onClick={() => onMessage?.(user)}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <AppIcon
                name="message-square"
                size="sm"
                className="!h-3.5 !w-3.5"
              />
              Message
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => onViewProfile?.(user)}
            className="ml-auto inline-flex items-center gap-0.5 text-xs font-semibold text-slate-600 hover:text-[#0a66c2]"
          >
            Profile
            <AppIcon
              name="chevron-right"
              size="sm"
              className="!h-3.5 !w-3.5 opacity-70"
            />
          </button>
        </div>
      )}
    </article>
  );
}

function BookingCardActions({
  user,
  name,
  role,
  verified,
  targetUserId,
  connectionStatus,
  onBook,
  onMessage,
  onViewProfile,
}) {
  const { showToast } = useToast();
  const menuRef = useRef(null);
  const currentUserId =
    getCurrentUserId() ||
    localStorage.getItem("userId") ||
    localStorage.getItem("UserId") ||
    "";
  const currentUserRole =
    localStorage.getItem("role") || localStorage.getItem("Role") || "";

  const [statusInfo, setStatusInfo] = useState(connectionStatus);
  const [menuOpen, setMenuOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [warningOpen, setWarningOpen] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);
  const [acknowledgedUnverified, setAcknowledgedUnverified] = useState(false);

  useEffect(() => {
    setStatusInfo(connectionStatus);
  }, [connectionStatus]);

  useEffect(() => {
    if (connectionStatus || !targetUserId) return undefined;
    let cancelled = false;
    fetchConnectionStatus(targetUserId)
      .then((info) => {
        if (!cancelled) setStatusInfo(info);
      })
      .catch(() => {
        if (!cancelled) {
          setStatusInfo({ status: null, direction: CONNECTION_DIRECTION.NONE });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [connectionStatus, targetUserId]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onDoc = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const refreshStatus = useCallback(async () => {
    if (!targetUserId) return;
    try {
      const info = await fetchConnectionStatus(targetUserId);
      setStatusInfo(info);
    } catch {
      setStatusInfo({ status: null, direction: CONNECTION_DIRECTION.NONE });
    }
  }, [targetUserId]);

  const status = statusInfo?.status
    ? normalizeConnectionStatus(statusInfo.status)
    : null;
  const direction = statusInfo?.direction || CONNECTION_DIRECTION.NONE;
  const requestId = statusInfo?.requestId;
  const isConnected =
    statusInfo?.isConnected || status === CONNECTION_STATUS.ACCEPTED;
  const isOutgoingPending =
    direction === CONNECTION_DIRECTION.OUTGOING &&
    status === CONNECTION_STATUS.PENDING;
  const isIncomingPending =
    direction === CONNECTION_DIRECTION.INCOMING &&
    status === CONNECTION_STATUS.PENDING;
  const canSend = canInitiateConnection(
    currentUserRole,
    user?.role ?? role,
    currentUserId,
    targetUserId
  );
  const targetVerified = isEffectivelyVerified(user || {});

  const openConnectFlow = () => {
    setMenuOpen(false);
    setAcknowledgedUnverified(false);
    if (!targetVerified) {
      setWarningOpen(true);
      return;
    }
    setIntroOpen(true);
  };

  const handleSend = async (message) => {
    if (!targetUserId || busy) return;
    setBusy(true);
    try {
      await sendConnectionRequest({
        targetUserId,
        message,
        acknowledgedUnverifiedRisk: acknowledgedUnverified || !targetVerified,
      });
      setIntroOpen(false);
      showToast("Connection request sent.");
      await refreshStatus();
    } catch (err) {
      showToast(
        getConnectionApiMessage(err, "Unable to send connection request."),
        { tone: "error" }
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRevoke = async () => {
    if (!requestId || busy) return;
    const ok = window.confirm(`Revoke your connection with ${name}?`);
    if (!ok) return;
    setMenuOpen(false);
    setBusy(true);
    try {
      await revokeConnection(requestId);
      showToast("Connection revoked.");
      await refreshStatus();
    } catch (err) {
      showToast(getConnectionApiMessage(err, "Unable to revoke connection."), {
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleWithdraw = async () => {
    if (!requestId || busy) return;
    setMenuOpen(false);
    setBusy(true);
    try {
      await cancelConnectionRequest(requestId);
      showToast("Connection request withdrawn.");
      await refreshStatus();
    } catch (err) {
      showToast(getConnectionApiMessage(err, "Unable to withdraw request."), {
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleAccept = async () => {
    if (!requestId || busy) return;
    setMenuOpen(false);
    setBusy(true);
    try {
      await acceptConnectionRequest(requestId);
      showToast("You’re now connected.");
      await refreshStatus();
    } catch (err) {
      showToast(getConnectionApiMessage(err, "Unable to accept request."), {
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDecline = async () => {
    if (!requestId || busy) return;
    setMenuOpen(false);
    setBusy(true);
    try {
      await declineConnectionRequest(requestId);
      showToast("Invitation declined.");
      await refreshStatus();
    } catch (err) {
      showToast(getConnectionApiMessage(err, "Unable to decline request."), {
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div
        className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onBook(user)}
          className="inline-flex h-8 items-center justify-center rounded-full bg-[#0a66c2] px-3 text-xs font-semibold text-white hover:bg-[#004182]"
        >
          Book Session
        </button>

        <div className="relative ml-auto" ref={menuRef}>
          <button
            type="button"
            aria-label="More actions"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            disabled={busy}
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <AppIcon name="more-horizontal" size="sm" />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              className="absolute right-0 z-30 mt-1.5 min-w-[11.5rem] overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
            >
              {isConnected ? (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                    onClick={() => {
                      setMenuOpen(false);
                      onMessage?.(user);
                    }}
                  >
                    <AppIcon
                      name="message-square"
                      size="sm"
                      className="!h-4 !w-4"
                    />
                    Message
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!requestId || busy}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                    onClick={handleRevoke}
                  >
                    Revoke connection
                  </button>
                </>
              ) : isIncomingPending ? (
                <>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!requestId || busy}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    onClick={handleAccept}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!requestId || busy}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    onClick={handleDecline}
                  >
                    Ignore
                  </button>
                </>
              ) : isOutgoingPending ? (
                <button
                  type="button"
                  role="menuitem"
                  disabled={!requestId || busy}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  onClick={handleWithdraw}
                >
                  Withdraw request
                </button>
              ) : canSend ? (
                <button
                  type="button"
                  role="menuitem"
                  disabled={busy}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  onClick={openConnectFlow}
                >
                  <AppIcon name="user-plus" size="sm" className="!h-4 !w-4" />
                  Connect now
                </button>
              ) : (
                <p className="px-3 py-2 text-xs text-slate-500">No actions</p>
              )}

              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                role="menuitem"
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                onClick={() => {
                  setMenuOpen(false);
                  onViewProfile?.(user);
                }}
              >
                View profile
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <ConnectWarningDialog
        open={warningOpen}
        targetName={name}
        onCancel={() => setWarningOpen(false)}
        onContinue={() => {
          setWarningOpen(false);
          setAcknowledgedUnverified(true);
          setIntroOpen(true);
        }}
        submitting={busy}
      />

      <ConnectIntroDialog
        open={introOpen}
        targetName={name}
        onCancel={() => setIntroOpen(false)}
        onSend={handleSend}
        submitting={busy}
      />
    </>
  );
}
