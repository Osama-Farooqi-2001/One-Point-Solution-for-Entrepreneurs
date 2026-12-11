import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import { updateMyProfile, uploadProfilePicture, uploadCnic } from "../api/profilesApi";
import {
  isPasswordSetupRequired,
  persistDashboardSession,
  resolveHomeDashboardRoute,
} from "../utils/authSession";

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

export default function CompleteProfile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [cnicFile, setCnicFile] = useState(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bio: "",
    category: "",
    domain: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }
    if (isPasswordSetupRequired()) {
      navigate("/setup-password", { replace: true });
      return;
    }
    // Routing policy: dashboard is home — don't keep users on this page.
    navigate(resolveHomeDashboardRoute(), { replace: true });
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await updateMyProfile({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        bio: form.bio,
        category: form.category,
        domain: form.domain,
        phone: form.phone,
      });

      if (profileImage) {
        try {
          await uploadProfilePicture(profileImage);
        } catch (uploadErr) {
          console.error("Profile image upload failed:", uploadErr);
        }
      }
      if (cnicFile) {
        try {
          await uploadCnic(cnicFile);
        } catch (uploadErr) {
          console.error("CNIC upload failed:", uploadErr);
        }
      }

      const dashboard = await API.get("/dashboard/me");
      const session = persistDashboardSession({
        role: dashboard.data?.role,
        isSuperAdmin: dashboard.data?.isSuperAdmin,
        dashboardRoute: dashboard.data?.dashboardRoute,
        redirectTo: dashboard.data?.redirectTo,
      });

      navigate(session.dashboardRoute || resolveHomeDashboardRoute(), { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to save your profile right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-xl ring-1 ring-slate-200">
        <p className="text-xs uppercase tracking-[0.25em] text-blue-600">Profile completion</p>
        <h1 className="mt-3 text-3xl font-bold">Complete your account setup</h1>
        <p className="mt-2 text-sm text-slate-500">
          Finish the required profile details to unlock your dashboard.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="text-sm text-slate-700">
              First name
              <input
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                className={inputClass}
                placeholder="First name"
              />
            </label>
            <label className="text-sm text-slate-700">
              Last name
              <input
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                className={inputClass}
                placeholder="Last name"
              />
            </label>
          </div>

          <label className="block text-sm text-slate-700">
            Email
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className={inputClass}
              placeholder="you@example.com"
            />
          </label>

          <label className="block text-sm text-slate-700">
            Phone
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className={inputClass}
              placeholder="Phone number"
            />
          </label>

          <label className="block text-sm text-slate-700">
            Bio
            <textarea
              name="bio"
              value={form.bio}
              onChange={handleChange}
              className={inputClass}
              rows={4}
              placeholder="Short introduction"
            />
          </label>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="text-sm text-slate-700">
              Category
              <input
                name="category"
                value={form.category}
                onChange={handleChange}
                className={inputClass}
                placeholder="Category"
              />
            </label>
            <label className="text-sm text-slate-700">
              Domain
              <input
                name="domain"
                value={form.domain}
                onChange={handleChange}
                className={inputClass}
                placeholder="Domain"
              />
            </label>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="text-sm text-slate-700">
              Profile image
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setProfileImage(e.target.files?.[0] ?? null)}
                className="mt-1 block w-full text-sm"
              />
            </label>
            <label className="text-sm text-slate-700">
              CNIC document
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setCnicFile(e.target.files?.[0] ?? null)}
                className="mt-1 block w-full text-sm"
              />
            </label>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-md hover:bg-blue-500 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Save and continue"}
          </button>
        </form>
      </div>
    </main>
  );
}
