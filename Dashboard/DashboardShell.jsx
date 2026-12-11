import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppIcon from "../src/components/ui/AppIcon";
import { formatDashboardRoleLabel } from "../src/utils/dashboardUtils";

const NAV_CONFIG = {
  Admin: [
    { label: "Dashboard", icon: "layout-dashboard", path: "/admin/dashboard" },
    {
      label: "Users", icon: "users",
      children: [
        { label: "All Users", path: "/admin/users" },
        { label: "Add User",  path: "/admin/users/add" },
        { label: "Roles",     path: "/admin/users/roles" },
      ],
    },
    {
      label: "Verification", icon: "building-2",
      children: [
        { label: "Pending",  path: "/admin/verification/pending" },
        { label: "Approved", path: "/admin/verification/approved" },
        { label: "Rejected", path: "/admin/verification/rejected" },
      ],
    },
    {
      label: "Notifications", icon: "bell",
      children: [
        { label: "All",  path: "/admin/notifications" },
        { label: "Send", path: "/admin/notifications/send" },
      ],
    },
    {
      label: "Reports", icon: "trending-up",
      children: [
        { label: "Overview",  path: "/admin/reports" },
        { label: "Analytics", path: "/admin/reports/analytics" },
        { label: "Export",    path: "/admin/reports/export" },
      ],
    },
  ],

  Entrepreneur: [
    { label: "Dashboard", icon: "layout-dashboard", path: "/entrepreneur/dashboard" },
    {
      label: "My Profile", icon: "user",
      children: [
        { label: "View Profile", path: "/entrepreneur/profile" },
        { label: "Edit Profile", path: "/entrepreneur/profile/edit" },
      ],
    },
    {
      label: "Mentors", icon: "graduation-cap",
      children: [
        { label: "Browse Mentors", path: "/entrepreneur/mentors" },
        { label: "My Sessions",   path: "/entrepreneur/mentors/sessions" },
      ],
    },
    {
      label: "Vendors", icon: "building-2",
      children: [
        { label: "Browse Vendors", path: "/entrepreneur/vendors" },
      ],
    },
    {
      label: "Reports", icon: "trending-up",
      children: [
        { label: "My Reports", path: "/entrepreneur/reports" },
      ],
    },
  ],

  Mentor: [
    { label: "Dashboard", icon: "layout-dashboard", path: "/mentor/dashboard" },
    {
      label: "My Profile", icon: "user",
      children: [
        { label: "View Profile", path: "/mentor/profile" },
        { label: "Edit Profile", path: "/mentor/profile/edit" },
      ],
    },
    {
      label: "Sessions", icon: "calendar",
      children: [
        { label: "Upcoming", path: "/mentor/sessions/upcoming" },
        { label: "Past",     path: "/mentor/sessions/past" },
        { label: "Requests", path: "/mentor/sessions/requests" },
      ],
    },
    {
      label: "Entrepreneurs", icon: "briefcase",
      children: [
        { label: "My Mentees", path: "/mentor/mentees" },
      ],
    },
  ],

  Vendor: [
    { label: "Dashboard", icon: "layout-dashboard", path: "/vendor/dashboard" },
    {
      label: "My Store", icon: "building-2",
      children: [
        { label: "Products",    path: "/vendor/products" },
        { label: "Add Product", path: "/vendor/products/add" },
      ],
    },
    {
      label: "Orders", icon: "package",
      children: [
        { label: "All Orders", path: "/vendor/orders" },
        { label: "Pending",    path: "/vendor/orders/pending" },
        { label: "Completed",  path: "/vendor/orders/completed" },
      ],
    },
    {
      label: "Reports", icon: "trending-up",
      children: [
        { label: "Sales",     path: "/vendor/reports/sales" },
        { label: "Analytics", path: "/vendor/reports/analytics" },
      ],
    },
  ],

  Marketing: [
    { label: "Dashboard", icon: "layout-dashboard", path: "/marketing/dashboard" },
    {
      label: "Campaigns", icon: "megaphone",
      children: [
        { label: "All Campaigns",   path: "/marketing/campaigns" },
        { label: "Create Campaign", path: "/marketing/campaigns/create" },
      ],
    },
    {
      label: "Analytics", icon: "trending-up",
      children: [
        { label: "Overview",    path: "/marketing/analytics" },
        { label: "Audience",    path: "/marketing/analytics/audience" },
        { label: "Conversions", path: "/marketing/analytics/conversions" },
      ],
    },
    {
      label: "Notifications", icon: "bell",
      children: [
        { label: "Send",    path: "/marketing/notifications/send" },
        { label: "History", path: "/marketing/notifications/history" },
      ],
    },
  ],
};

export default function DashboardShell({ children }) {
  const navigate = useNavigate();

  const [role, setRole]               = useState("...");
  const [username, setUsername]       = useState("...");
  const [roleLoading, setRoleLoading] = useState(true);
  const [openSection, setOpenSection] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) { navigate("/login"); return; }

    fetch("/api/roles/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          localStorage.clear();
          navigate("/login");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (!data) return;
        const cleanRole     = String(data.role     ?? "User").replace(/"/g, "").trim();
        const cleanUsername = String(data.username ?? "User").trim();
        setRole(cleanRole);
        setUsername(cleanUsername);
        localStorage.setItem("role",     cleanRole);
        localStorage.setItem("username", cleanUsername);
      })
      .catch(() => {
        setRole((localStorage.getItem("role") ?? "User").replace(/"/g, "").trim());
        setUsername(localStorage.getItem("username") ?? "User");
      })
      .finally(() => setRoleLoading(false));
  }, [token, navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const navItems = NAV_CONFIG[role] ?? [];

  const toggleSection = (label) =>
    setOpenSection((prev) => (prev === label ? null : label));

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="flex min-h-screen">

        <aside className="w-72 bg-slate-900 text-slate-100 flex flex-col">

          <div className="px-6 py-6 border-b border-slate-700">
            <span className="text-sm uppercase tracking-[0.2em] text-slate-400">
              Upstart
            </span>
            <div className="mt-6 flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center text-slate-100">
                <AppIcon name="rocket" size="md" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">UPSTART</p>
                <h1 className="text-xl font-bold">Enterprise Hub</h1>
              </div>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
            {navItems.map((section) => (
              <div key={section.label}>
                {!section.children ? (
                  <button
                    onClick={() => navigate(section.path)}
                    className="w-full text-left rounded-2xl px-4 py-3 flex items-center gap-3 text-sm hover:bg-slate-800 transition"
                  >
                    <AppIcon name={section.icon} size="sm" className="text-slate-300" />
                    <span className="flex-1">{section.label}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => toggleSection(section.label)}
                    className="w-full text-left rounded-2xl px-4 py-3 flex items-center gap-3 text-sm hover:bg-slate-800 transition"
                  >
                    <AppIcon name={section.icon} size="sm" className="text-slate-300" />
                    <span className="flex-1">{section.label}</span>
                    <AppIcon
                      name="chevron-down"
                      size="xs"
                      className={`text-slate-400 transition-transform duration-300 ${
                        openSection === section.label ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                )}

                {section.children && openSection === section.label && (
                  <div className="ml-4 mt-1 mb-1 space-y-0.5 border-l border-slate-700 pl-3">
                    {section.children.map((child) => (
                      <button
                        key={child.label}
                        onClick={() => navigate(child.path)}
                        className="w-full text-left rounded-xl px-3 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-800 transition"
                      >
                        {child.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="px-6 py-5 border-t border-slate-700">
            <div className="text-xs uppercase text-slate-500 tracking-[0.2em] mb-3">
              Your Access
            </div>
            <div className="rounded-3xl bg-slate-800 p-4">
              <p className="text-sm text-slate-300">{formatDashboardRoleLabel(role)}</p>
              <p className="mt-2 text-white font-semibold">{username}</p>
              <p className="mt-1 text-slate-400 text-sm">
                Role:{" "}
                {roleLoading
                  ? <span className="text-slate-500 italic">fetching...</span>
                  : <span className="text-white font-semibold">{formatDashboardRoleLabel(role)}</span>
                }
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="mt-5 w-full rounded-2xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-600 transition"
            >
              Logout
            </button>
          </div>

        </aside>

        <main className="flex-1 p-8">
          {children}
        </main>

      </div>
    </div>
  );
}