import React, { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import AppIcon from "../../../src/components/ui/AppIcon";
import { Alert, AlertDescription, AlertTitle } from "../../../src/components/ui/Alert";
import { createAdminUser } from "../../../src/api/adminApi";
import {
  fetchAssignableRoles,
  getAuthFlowErrorMessage,
  getApiFieldErrors,
  getApiErrorMessage,
} from "../../../src/api/authApi";
import { VIEW_KEYS } from "../../constants/views";

const EMPTY_FORM = {
  firstName: "",
  middleName: "",
  lastName: "",
  email: "",
  role: "",
};

function fieldClass(hasError) {
  return [
    "w-full rounded-xl border bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900",
    "placeholder:text-slate-400 transition",
    "focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0a66c2]/25 focus:border-[#0a66c2]",
    "disabled:cursor-not-allowed disabled:opacity-60",
    hasError ? "border-red-300 focus:ring-red-200" : "border-slate-200 hover:border-slate-300",
  ].join(" ");
}

function validateForm(formData) {
  const errors = {};
  if (!formData.firstName.trim()) errors.firstName = "Required.";
  if (!formData.lastName.trim()) errors.lastName = "Required.";
  if (!formData.email.trim()) errors.email = "Required.";
  if (!formData.role) errors.role = "Select a role.";
  return errors;
}

export default function AddUserView({ onNavigate, navigateToView }) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [roles, setRoles] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [createdUser, setCreatedUser] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadRoles() {
      setRolesLoading(true);
      try {
        const list = await fetchAssignableRoles();
        const names = list
          .map((r) => r.name)
          .filter(Boolean)
          .filter((name) => {
            const key = String(name).toLowerCase();
            return (
              key !== "superadmin" &&
              key !== "super admin" &&
              key !== "super_admin"
            );
          });
        if (!cancelled) setRoles(names);
      } catch {
        if (!cancelled) setRoles([]);
      } finally {
        if (!cancelled) setRolesLoading(false);
      }
    }

    loadRoles();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    setError("");
  };

  const goManageUsers = () => {
    setCreatedUser(null);
    if (navigateToView) navigateToView(VIEW_KEYS.USERS);
    else onNavigate?.("/users");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const errors = validateForm(formData);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      const result = await createAdminUser({
        firstName: formData.firstName,
        middleName: formData.middleName || null,
        lastName: formData.lastName,
        email: formData.email,
        role: formData.role,
      });

      const username =
        result?.username ||
        result?.userName ||
        result?.UserName ||
        result?.user?.username ||
        result?.user?.userName;

      setCreatedUser({
        username: username || null,
        email: formData.email.trim(),
        role: formData.role,
        name: `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim(),
      });
      setFormData(EMPTY_FORM);
      setFieldErrors({});
      window.dispatchEvent(new CustomEvent("dashboard:stats-refresh"));
    } catch (err) {
      const status = err?.status || err?.response?.status;
      const apiFields = getApiFieldErrors(err);
      const emailFieldError =
        apiFields.email ||
        apiFields.Email ||
        (typeof err?.response?.data?.message === "string" &&
        /email/i.test(err.response.data.message)
          ? err.response.data.message
          : "");

      if (emailFieldError) {
        setFieldErrors((prev) => ({ ...prev, email: emailFieldError }));
      }

      if (status === 409) {
        setFieldErrors((prev) => ({
          ...prev,
          email: emailFieldError || getApiErrorMessage(err, "Email already registered."),
        }));
        setError("");
      } else if (status === 400) {
        setError(
          emailFieldError
            ? ""
            : getAuthFlowErrorMessage(err, "Check the form and try again.")
        );
      } else if (status === 401 || status === 403) {
        setError("Not authorized to create users.");
      } else {
        setError(getAuthFlowErrorMessage(err, "Could not create user."));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader title="Add New User" icon="users" subtitle="" />

      {createdUser ? (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
          role="presentation"
          onClick={() => setCreatedUser(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="user-created-title"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_24px_64px_-24px_rgba(15,23,42,0.45)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-5 pb-4 pt-5 sm:px-6">
              <div className="flex min-w-0 items-start gap-3.5">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                  <AppIcon name="circle-check" size="md" />
                </span>
                <div className="min-w-0 pt-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-600">
                    Success
                  </span>
                  <h2
                    id="user-created-title"
                    className="mt-1.5 text-lg font-semibold leading-snug tracking-tight text-slate-950"
                  >
                    User created
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCreatedUser(null)}
                title="Close"
                aria-label="Close"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <AppIcon name="x" size="sm" />
              </button>
            </div>

            <div className="mx-5 border-t border-slate-100 sm:mx-6" />

            <div className="space-y-4 px-5 py-5 sm:px-6">
              <p className="text-[15px] leading-relaxed text-slate-600">
                Login credentials were emailed to the new account.
              </p>
              <div className="space-y-2 rounded-xl bg-slate-50 px-3.5 py-3 text-sm ring-1 ring-slate-100">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Name
                  </span>
                  <span className="text-right font-medium text-slate-800">
                    {createdUser.name || "—"}
                  </span>
                </div>
                {createdUser.username ? (
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Username
                    </span>
                    <span className="text-right font-medium text-slate-800">
                      @{createdUser.username}
                    </span>
                  </div>
                ) : null}
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Email
                  </span>
                  <span className="break-all text-right font-medium text-slate-800">
                    {createdUser.email || "—"}
                  </span>
                </div>
                {createdUser.role ? (
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Role
                    </span>
                    <span className="rounded-full bg-[#e8f1fb] px-2.5 py-0.5 text-xs font-semibold text-[#0a66c2] ring-1 ring-[#c9daf0]">
                      {createdUser.role}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:px-6">
              <button
                type="button"
                onClick={() => setCreatedUser(null)}
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-slate-900"
              >
                Add another
              </button>
              <button
                type="button"
                onClick={goManageUsers}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0a66c2] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#004182]"
              >
                View users
                <AppIcon name="chevron-right" size="sm" className="!h-3.5 !w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="firstName" className="mb-2 block text-sm font-medium text-slate-700">
                First name <span className="text-red-500">*</span>
              </label>
              <input
                id="firstName"
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="John"
                className={fieldClass(Boolean(fieldErrors.firstName))}
                aria-invalid={Boolean(fieldErrors.firstName)}
              />
              {fieldErrors.firstName ? (
                <p className="mt-1.5 text-xs text-red-600">{fieldErrors.firstName}</p>
              ) : null}
            </div>
            <div>
              <label htmlFor="middleName" className="mb-2 block text-sm font-medium text-slate-700">
                Middle name
              </label>
              <input
                id="middleName"
                type="text"
                name="middleName"
                value={formData.middleName}
                onChange={handleChange}
                placeholder="Optional"
                className={fieldClass(false)}
              />
            </div>
            <div>
              <label htmlFor="lastName" className="mb-2 block text-sm font-medium text-slate-700">
                Last name <span className="text-red-500">*</span>
              </label>
              <input
                id="lastName"
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Doe"
                className={fieldClass(Boolean(fieldErrors.lastName))}
                aria-invalid={Boolean(fieldErrors.lastName)}
              />
              {fieldErrors.lastName ? (
                <p className="mt-1.5 text-xs text-red-600">{fieldErrors.lastName}</p>
              ) : null}
            </div>
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              type="email"
              name="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={fieldClass(Boolean(fieldErrors.email))}
              aria-invalid={Boolean(fieldErrors.email)}
            />
            {fieldErrors.email ? (
              <p className="mt-1.5 text-xs text-red-600">{fieldErrors.email}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="role" className="mb-2 block text-sm font-medium text-slate-700">
              Role <span className="text-red-500">*</span>
            </label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              disabled={rolesLoading || roles.length === 0}
              className={fieldClass(Boolean(fieldErrors.role))}
              aria-invalid={Boolean(fieldErrors.role)}
            >
              <option value="" disabled>
                {rolesLoading
                  ? "Loading…"
                  : roles.length === 0
                    ? "No roles available"
                    : "Select a role"}
              </option>
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </option>
              ))}
            </select>
            {fieldErrors.role ? (
              <p className="mt-1.5 text-xs text-red-600">{fieldErrors.role}</p>
            ) : null}
          </div>

          {error ? (
            <Alert variant="error">
              <AlertTitle>Couldn’t create user</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={loading || rolesLoading}
              className="rounded-xl bg-[#0a66c2] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#004182] disabled:opacity-60"
            >
              {loading ? "Creating…" : "Create User"}
            </button>
            {(onNavigate || navigateToView) && (
              <button
                type="button"
                onClick={goManageUsers}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Back
              </button>
            )}
          </div>
        </form>
      </div>
    </>
  );
}
