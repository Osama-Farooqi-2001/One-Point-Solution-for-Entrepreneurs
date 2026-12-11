import React, { useCallback, useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import { useToast } from "../../../src/components/ui/ToastProvider";
import { useDashboardNavigationContext } from "../../context/DashboardNavigationContext";
import { VIEW_KEYS } from "../../constants/views";
import {
  acceptConnectionRequest,
  cancelConnectionRequest,
  declineConnectionRequest,
  fetchIncomingConnectionRequests,
  fetchOutgoingConnectionRequests,
  getConnectionApiMessage,
} from "../../../src/api/connectionsApi";
import {
  CONNECTION_STATUS,
  normalizeConnectionStatus,
} from "../../../src/utils/connectionRules";
import {
  ConnectionRow,
  EmptyState,
  peerFromRequest,
} from "../../components/connections/ConnectionListParts";

/**
 * Pending approvals (incoming) + sent requests waiting for a response.
 */
export default function ConnectionRequestsView() {
  const { showToast } = useToast();
  const { navigateToView } = useDashboardNavigationContext();
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const results = await Promise.allSettled([
        fetchIncomingConnectionRequests(),
        fetchOutgoingConnectionRequests(),
      ]);
      const [inResult, outResult] = results;
      const failed = results.filter((r) => r.status === "rejected");
      if (failed.length === results.length) {
        throw failed[0].reason;
      }
      if (failed.length) {
        showToast({
          title: "Some requests failed to load",
          description: getConnectionApiMessage(
            failed[0].reason,
            "Please refresh and try again."
          ),
          tone: "error",
        });
      }

      const inReqs = inResult.status === "fulfilled" ? inResult.value : [];
      const outReqs = outResult.status === "fulfilled" ? outResult.value : [];

      setIncoming(
        (Array.isArray(inReqs) ? inReqs : []).filter(
          (r) => normalizeConnectionStatus(r.status) === CONNECTION_STATUS.PENDING
        )
      );
      setOutgoing(
        (Array.isArray(outReqs) ? outReqs : []).filter(
          (r) => normalizeConnectionStatus(r.status) === CONNECTION_STATUS.PENDING
        )
      );
    } catch (err) {
      setIncoming([]);
      setOutgoing([]);
      setError(getConnectionApiMessage(err, "Unable to load connection requests."));
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const openProfile = (userId) => {
    if (!userId) return;
    navigateToView?.(VIEW_KEYS.PUBLIC_PROFILE, { userId });
  };

  const runAction = async (id, action, successMessage) => {
    if (!id || busyId) return;
    setBusyId(id);
    try {
      await action(id);
      showToast(successMessage);
      await load();
    } catch (err) {
      showToast(getConnectionApiMessage(err, "Action failed."), { tone: "error" });
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = incoming.length + outgoing.length;

  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl">
      <PageHeader
        title="Sent Requests"
        icon="handshake"
        subtitle=""
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-500">
          {loading
            ? "Loading…"
            : pendingCount === 0
              ? "No pending requests"
              : pendingCount === 1
                ? "1 pending request"
                : `${pendingCount} pending requests`}
        </p>
        <button
          type="button"
          onClick={load}
          className="text-sm font-semibold text-[#0a66c2] hover:underline"
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <LoadingInline label="Loading requests…" />
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-4 py-3 sm:px-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Invitations ({incoming.length})
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                People who want to connect with you
              </p>
            </div>
            {incoming.length === 0 ? (
              <EmptyState text="No pending invitations." />
            ) : (
              <ul className="divide-y divide-slate-200">
                {incoming.map((request) => {
                  const peer = peerFromRequest(request, "incoming");
                  return (
                    <li key={request.id}>
                      <ConnectionRow
                        peer={peer}
                        message={request.message}
                        onOpen={() => openProfile(peer?.userId)}
                      >
                        <button
                          type="button"
                          disabled={busyId === request.id}
                          onClick={() =>
                            runAction(
                              request.id,
                              acceptConnectionRequest,
                              "Connection request accepted"
                            )
                          }
                          className="inline-flex h-9 items-center justify-center rounded-full bg-[#0a66c2] px-4 text-sm font-semibold text-white hover:bg-[#004182] disabled:opacity-50"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={busyId === request.id}
                          onClick={() =>
                            runAction(
                              request.id,
                              declineConnectionRequest,
                              "Invitation declined"
                            )
                          }
                          className="inline-flex h-9 items-center justify-center rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          Ignore
                        </button>
                      </ConnectionRow>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-4 py-3 sm:px-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Sent ({outgoing.length})
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Requests waiting for a response
              </p>
            </div>
            {outgoing.length === 0 ? (
              <EmptyState text="No outgoing connection requests." />
            ) : (
              <ul className="divide-y divide-slate-200">
                {outgoing.map((request) => {
                  const peer = peerFromRequest(request, "outgoing");
                  return (
                    <li key={request.id}>
                      <ConnectionRow
                        peer={peer}
                        message={request.message}
                        badge="Pending"
                        onOpen={() => openProfile(peer?.userId)}
                      >
                        <button
                          type="button"
                          disabled={busyId === request.id}
                          onClick={() =>
                            runAction(
                              request.id,
                              cancelConnectionRequest,
                              "Connection request withdrawn"
                            )
                          }
                          className="inline-flex h-9 items-center justify-center rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          Withdraw
                        </button>
                      </ConnectionRow>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
