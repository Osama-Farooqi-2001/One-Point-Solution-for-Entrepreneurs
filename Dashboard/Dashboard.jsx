import React, { useEffect, useMemo } from "react";
import { useDashboardAuth } from "./hooks/useDashboardAuth";
import { useDashboardNavigation } from "./hooks/useDashboardNavigation";
import { useDashboardStats } from "./hooks/useDashboardStats";
import { useNotifications } from "./hooks/useNotifications";
import { useUnreadMessages } from "./hooks/useUnreadMessages";
import { getNavSectionsForRole } from "./constants/navigation";
import { DashboardNavigationProvider } from "./context/DashboardNavigationContext";
import { BookmarksProvider, useBookmarksContext } from "./context/BookmarksContext";
import DashboardLayout from "./components/layout/DashboardLayout";
import DashboardContentRouter from "./views/DashboardContentRouter";
import { VIEW_KEYS } from "./constants/views";
import { isProfileCompletionRequired } from "../src/utils/authSession";

const PROFILE_COMPLETION_ALLOWED = new Set([
  VIEW_KEYS.PROFILE,
  VIEW_KEYS.PROFILE_SETTINGS,
]);

function DashboardInner() {
  const auth = useDashboardAuth();
  const navigation = useDashboardNavigation();
  const { stats, loading: statsLoading, refresh: refreshStats } = useDashboardStats();
  const { unreadCount } = useNotifications();
  const { unreadMessages } = useUnreadMessages();
  const { count: favoritesCount } = useBookmarksContext();

  const completionRequired = isProfileCompletionRequired();

  useEffect(() => {
    if (!completionRequired) return;
    if (PROFILE_COMPLETION_ALLOWED.has(navigation.currentView)) return;
    navigation.navigateToView(VIEW_KEYS.PROFILE_SETTINGS, { complete: "1" });
  }, [completionRequired, navigation.currentView, navigation.navigateToView]);

  const mergedStats = useMemo(
    () => ({
      ...stats,
      unreadNotifications: unreadCount,
      favoritesCount: favoritesCount || stats.favoritesCount,
    }),
    [stats, unreadCount, favoritesCount]
  );

  const navSections = useMemo(
    () =>
      getNavSectionsForRole(
        auth.role,
        auth.isSuperAdmin,
        auth.hasPermission,
        favoritesCount
      ),
    [auth.role, auth.isSuperAdmin, auth.hasPermission, favoritesCount]
  );

  if (!auth.token) return null;

  return (
    <DashboardNavigationProvider value={navigation}>
      <DashboardLayout
        auth={auth}
        navSections={navSections}
        openSection={navigation.openSection}
        onToggleSection={navigation.toggleSection}
        onNavigate={navigation.handleNavigate}
        unreadNotifications={unreadCount}
        unreadMessages={unreadMessages}
        favoritesCount={favoritesCount}
      >
        <DashboardContentRouter
          currentView={navigation.currentView}
          viewParams={navigation.viewParams}
          auth={auth}
          stats={mergedStats}
          statsLoading={statsLoading}
          onNavigate={navigation.handleNavigate}
          navigateToView={navigation.navigateToView}
          canAccessView={auth.canAccessView}
          onStatsRefresh={refreshStats}
        />
      </DashboardLayout>
    </DashboardNavigationProvider>
  );
}

export default function Dashboard() {
  return (
    <BookmarksProvider>
      <DashboardInner />
    </BookmarksProvider>
  );
}
