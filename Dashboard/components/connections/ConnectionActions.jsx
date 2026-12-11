import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  acceptConnectionRequest,
  cancelConnectionRequest,
  declineConnectionRequest,
  fetchConnectionStatus,
  getConnectionApiMessage,
  sendConnectionRequest,
} from "../../../src/api/connectionsApi";
import {
  CONNECTION_DIRECTION,
  CONNECTION_STATUS,
  canInitiateConnection,
  getCurrentUserId,
  normalizeConnectionStatus,
} from "../../../src/utils/connectionRules";
import { isEffectivelyVerified } from "../../../src/utils/verificationStatus";
import { useToast } from "../../../src/components/ui/ToastProvider";
import AppIcon from "../../../src/components/ui/AppIcon";
import ConnectWarningDialog from "./ConnectWarningDialog";
import ConnectIntroDialog from "./ConnectIntroDialog";

/**
 * Connection action controls (public profile + Discover rows).
 * Favorite remains separate (BookmarkButton).
 */
export default function ConnectionActions({
  targetUser,
  currentUserRole: currentUserRoleProp,
  currentUserId: currentUserIdProp,
  compact = false,
  /** "default" | "directory" — directory matches Discover search cards */
  tone = "default",
  /** Optional prefetched status from batch endpoint (avoids N+1 on grids). */
  initialStatus = null,
  /** Directory cards defer status fetch until visible unless initialStatus is set. */
  lazyStatus = false,
}) {
  const { showToast } = useToast();
  const rootRef = useRef(null);
  const currentUserId =
    currentUserIdProp ||
    getCurrentUserId() ||
    localStorage.getItem("userId") ||
    localStorage.getItem("UserId") ||
    "";
  const currentUserRole =
    currentUserRoleProp ||
    localStorage.getItem("role") ||
    localStorage.getItem("Role") ||
    "";
  const targetUserId = targetUser?.userId ?? targetUser?.id ?? targetUser?.UserId;

  const [statusInfo, setStatusInfo] = useState(initialStatus);
  const [loading, setLoading] = useState(
    Boolean(targetUserId) && !initialStatus && !lazyStatus
  );
  const [busy, setBusy] = useState(false);
  const [warningOpen, setWarningOpen] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);
  const [acknowledgedUnverified, setAcknowledgedUnverified] = useState(false);
  const [shouldFetch, setShouldFetch] = useState(!lazyStatus || Boolean(initialStatus));

  const canSend = canInitiateConnection(
    currentUserRole,
    targetUser?.role,
    currentUserId,
    targetUserId
  );

  const refreshStatus = useCallback(async () => {
    if (!targetUserId) {
      setStatusInfo(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const info = await fetchConnectionStatus(targetUserId);
      setStatusInfo(info);
    } catch {
      setStatusInfo({ status: null, direction: CONNECTION_DIRECTION.NONE });
    } finally {
      setLoading(false);
    }
  }, [targetUserId]);

  useEffect(() => {
    if (initialStatus) {
      setStatusInfo(initialStatus);
      setLoading(false);
    }
  }, [initialStatus]);

  useEffect(() => {
    if (!lazyStatus || !targetUserId || initialStatus) return undefined;
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShouldFetch(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldFetch(true);
          observer.disconnect();
        }
      },
      { rootMargin: "120px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [lazyStatus, targetUserId, initialStatus]);

  useEffect(() => {
    if (!shouldFetch || initialStatus) return;
    refreshStatus();
  }, [shouldFetch, initialStatus, refreshStatus]);

  const status = statusInfo?.status
    ? normalizeConnectionStatus(statusInfo.status)
    : null;
  const direction = statusInfo?.direction || CONNECTION_DIRECTION.NONE;
  const requestId = statusInfo?.requestId;
  const isConnected =
    statusInfo?.isConnected || status === CONNECTION_STATUS.ACCEPTED;
  const isOutgoingPending =
    direction === CONNECTION_DIRECTION.OUTGOING && status === CONNECTION_STATUS.PENDING;
  const isIncomingPending =
    direction === CONNECTION_DIRECTION.INCOMING && status === CONNECTION_STATUS.PENDING;

  const targetVerified = isEffectivelyVerified(targetUser || {});

  const openConnectFlow = (e) => {
    e?.stopPropagation?.();
    setAcknowledgedUnverified(false);
    if (!targetVerified) {
      setWarningOpen(true);
      return;
    }
    setIntroOpen(true);
  };

  const handleWarningContinue = () => {
    setWarningOpen(false);
    setAcknowledgedUnverified(true);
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
      showToast("Connection request sent. They’ll get an email and in-app notification.");
      await refreshStatus();
    } catch (err) {
      showToast(getConnectionApiMessage(err, "Unable to send connection request."), {
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleAccept = async (e) => {
    e?.stopPropagation?.();
    if (!requestId || busy) return;
    setBusy(true);
    try {
      await acceptConnectionRequest(requestId);
      showToast("You’re now connected. They’ve been notified by email and in-app.");
      await refreshStatus();
    } catch (err) {
      showToast(getConnectionApiMessage(err, "Unable to accept request."), {
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDecline = async (e) => {
    e?.stopPropagation?.();
    if (!requestId || busy) return;
    setBusy(true);
    try {
      await declineConnectionRequest(requestId);
      showToast("Invitation declined");
      await refreshStatus();
    } catch (err) {
      showToast(getConnectionApiMessage(err, "Unable to decline request."), {
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async (e) => {
    e?.stopPropagation?.();
    if (!requestId || busy) return;
    setBusy(true);
    try {
      await cancelConnectionRequest(requestId);
      showToast("Connection request cancelled");
      await refreshStatus();
    } catch (err) {
      showToast(getConnectionApiMessage(err, "Unable to cancel request."), {
        tone: "error",
      });
    } finally {
      setBusy(false);
    }
  };

  if (!targetUserId) {
    return null;
  }

  const isDirectory = tone === "directory";
  const wrapProps = lazyStatus ? { ref: rootRef } : {};
  const btnPrimary = isDirectory
    ? "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-[#0a66c2] px-2.5 text-xs font-semibold text-white hover:bg-[#004182] disabled:opacity-50"
    : compact
      ? "inline-flex h-8 items-center rounded-full bg-[#0a66c2] px-3.5 text-sm font-semibold text-white hover:bg-[#004182] disabled:opacity-50"
      : "inline-flex h-9 items-center rounded-full bg-[#0a66c2] px-4 text-sm font-semibold text-white hover:bg-[#004182] disabled:opacity-50";
  const btnOutline = isDirectory
    ? "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
    : compact
      ? "inline-flex h-8 items-center rounded-full border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
      : "inline-flex h-9 items-center rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";
  const btnPending = isDirectory
    ? "inline-flex h-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-500"
    : compact
      ? "inline-flex h-8 items-center rounded-full border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-500"
      : "inline-flex h-9 items-center rounded-full border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-500";
  const btnConnected = isDirectory
    ? "inline-flex h-8 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800"
    : compact
      ? "inline-flex h-8 items-center rounded-full border border-emerald-200 bg-emerald-50 px-3.5 text-sm font-semibold text-emerald-800"
      : "inline-flex h-9 items-center rounded-full border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-800";

  // While status loads, still show Connect for eligible entrepreneurs (LinkedIn-style).
  if (loading && canSend) {
    return (
      <div {...wrapProps}>
        <button type="button" disabled className={btnPending}>
          …
        </button>
      </div>
    );
  }

  if (loading) {
    return <div {...wrapProps} />;
  }

  if (isIncomingPending) {
    return (
      <div {...wrapProps} className="flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
        <button type="button" disabled={busy} onClick={handleAccept} className={btnPrimary}>
          {busy ? "..." : "Accept"}
        </button>
        <button type="button" disabled={busy} onClick={handleDecline} className={btnOutline}>
          Ignore
        </button>
      </div>
    );
  }

  if (isConnected) {
    return (
      <div {...wrapProps}>
        <button type="button" disabled className={btnConnected}>
          Connected
        </button>
      </div>
    );
  }

  if (isOutgoingPending) {
    return (
      <div {...wrapProps} className="flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
        <button type="button" disabled className={btnPending}>
          Pending
        </button>
        {requestId && (
          <button type="button" disabled={busy} onClick={handleCancel} className={btnOutline}>
            Withdraw
          </button>
        )}
      </div>
    );
  }

  if (!canSend) {
    return <div {...wrapProps} />;
  }

  return (
    <div {...wrapProps} onClick={(e) => e.stopPropagation()}>
      <button type="button" disabled={busy} onClick={openConnectFlow} className={btnPrimary}>
        {isDirectory ? (
          <AppIcon name="user-plus" size="sm" className="!h-3.5 !w-3.5" />
        ) : null}
        Connect
      </button>

      <ConnectWarningDialog
        open={warningOpen}
        targetName={targetUser?.fullName || targetUser?.displayName}
        onCancel={() => setWarningOpen(false)}
        onContinue={handleWarningContinue}
        submitting={busy}
      />

      <ConnectIntroDialog
        open={introOpen}
        targetName={targetUser?.fullName || targetUser?.displayName}
        onCancel={() => setIntroOpen(false)}
        onSend={handleSend}
        submitting={busy}
      />
    </div>
  );
}
