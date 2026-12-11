import React, { useEffect, useState } from "react";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import { fetchRejectionHistory } from "../../../src/api/verificationApi";
import { getApiErrorMessage } from "../../../src/api/authApi";

export default function RejectionHistoryPanel({ userId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;
    setLoading(true);
    fetchRejectionHistory(userId)
      .then((list) => {
        if (!cancelled) setItems(list);
      })
      .catch((err) => {
        if (!cancelled) {
          setItems([]);
          setError(getApiErrorMessage(err, "Unable to load rejection history."));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (loading) {
    return <LoadingInline label="Loading rejection history…" size="sm" />;
  }

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (items.length === 0) {
    return <p className="text-sm text-slate-500">No rejection history recorded.</p>;
  }

  return (
    <ul className="space-y-3">
      {items.map((entry) => (
        <li key={entry.id} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-slate-900">
              {entry.rejectedAt
                ? new Date(entry.rejectedAt).toLocaleString()
                : "Date unavailable"}
            </p>
            <p className="text-xs text-slate-500">by {entry.rejectedBy}</p>
          </div>
          <p className="mt-2 text-sm text-slate-700 whitespace-pre-wrap">{entry.reason}</p>
          {entry.documentReference && (
            <p className="mt-1 text-xs text-slate-400">
              Ref: {entry.documentReference}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
