import { useState, useEffect, useCallback } from "react";
import { fetchDashboardStats } from "../../src/api/dashboardApi";

const DEFAULT_STATS = {
  activeUsers: 0,
  inactiveUsers: 0,
  totalUsers: 0,
  pendingVerifications: 0,
  verifiedProviders: 0,
  verifiedUsers: 0,
  rejectedUsers: 0,
  unverifiedUsers: 0,
  totalMentors: 0,
  totalVendors: 0,
  totalEntrepreneurs: 0,
  totalMarketing: 0,
  totalCouriers: 0,
  totalBookings: 0,
  totalNotifications: 0,
  totalBookmarks: 0,
  myBookings: 0,
  availableMentors: 0,
  availableVendors: 0,
  pendingBookings: 0,
  completedSessions: 0,
  myServices: 0,
  averageRating: 0,
  unreadNotifications: 0,
  favoritesCount: 0,
};

function normalizeStats(raw = {}) {
  const verifiedUsers =
    raw.verifiedUsers ??
    raw.totalVerified ??
    raw.VerifiedUsers ??
    raw.verifiedProviders ??
    0;
  const rejectedUsers =
    raw.rejectedUsers ?? raw.totalRejected ?? raw.RejectedUsers ?? 0;
  const unverifiedUsers =
    raw.unverifiedUsers ??
    raw.totalUnverified ??
    raw.UnverifiedUsers ??
    raw.pendingVerifications ??
    0;
  const pendingVerifications =
    raw.pendingVerifications ?? raw.PendingVerifications ?? unverifiedUsers ?? 0;

  return {
    ...DEFAULT_STATS,
    ...raw,
    verifiedUsers: Number(verifiedUsers) || 0,
    rejectedUsers: Number(rejectedUsers) || 0,
    unverifiedUsers: Number(unverifiedUsers) || 0,
    pendingVerifications: Number(pendingVerifications) || 0,
    verifiedProviders: Number(raw.verifiedProviders ?? verifiedUsers) || 0,
  };
}

export function useDashboardStats() {
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const data = await fetchDashboardStats();
      setStats(normalizeStats(data));
      setError("");
      return normalizeStats(data);
    } catch {
      setError("Unable to load live dashboard stats.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    refresh().then(() => {
      if (cancelled) return;
    });

    const onRefresh = () => {
      if (!cancelled) refresh();
    };
    window.addEventListener("dashboard:stats-refresh", onRefresh);

    return () => {
      cancelled = true;
      window.removeEventListener("dashboard:stats-refresh", onRefresh);
    };
  }, [refresh]);

  return { stats, loading, error, refresh };
}
