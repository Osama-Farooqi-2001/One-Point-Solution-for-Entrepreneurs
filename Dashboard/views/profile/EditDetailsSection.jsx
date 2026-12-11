import React, { useEffect, useMemo, useState } from "react";
import { getApiErrorMessage, getApiFieldErrors } from "../../../src/api/authApi";
import { isAdminRole, isServiceProvider, normalizeRole } from "../../constants/roles";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import {
  roleRequiresNtn,
  roleShowsCnicNumber,
  roleUsesPlaceholderCnic,
  PLACEHOLDER_CNIC,
} from "../../../src/utils/profileRequirements";
import {
  buildProfileFormDraftKey,
  clearSessionFormDraft,
  mergeFormWithDraft,
  readSessionFormDraft,
  writeSessionFormDraft,
} from "../../../src/utils/sessionFormDraft";

const inputClass =
  "w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";
const readOnlyClass = `${inputClass} bg-slate-50 text-slate-700`;

const PROFILE_DOMAINS = [
  "Technology",
  "Retail & E-commerce",
  "Food & Hospitality",
  "Healthcare",
  "Education",
  "Logistics & Supply Chain",
];

const PROFILE_CATEGORIES_BY_DOMAIN = {
  Technology: [
    "SaaS",
    "Mobile Apps",
    "Web Development",
    "AI / ML",
    "Cybersecurity",
    "IT Consulting",
  ],
  "Retail & E-commerce": [
    "Fashion",
    "Electronics",
    "Home & Living",
    "Marketplace Seller",
    "Wholesale",
    "Dropshipping",
  ],
  "Food & Hospitality": [
    "Restaurant",
    "Cafe",
    "Cloud Kitchen",
    "Catering",
    "Food Delivery",
    "Hospitality Services",
  ],
  Healthcare: [
    "Clinic",
    "Pharmacy",
    "Wellness",
    "Medical Devices",
    "Telehealth",
    "Diagnostics",
  ],
  Education: [
    "Tutoring",
    "EdTech",
    "Training Institute",
    "Career Coaching",
    "Language School",
    "Corporate Training",
  ],
  "Logistics & Supply Chain": [
    "Last-mile Delivery",
    "Warehousing",
    "Freight",
    "Courier",
    "Inventory Management",
    "Import / Export",
  ],
};

function emptyForm() {
  return {
    firstName: "",
    middleName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    bio: "",
    headline: "",
    domain: "",
    category: "",
    ntnNumber: "",
  };
}

/**
 * My Profile — Edit Profile.
 * Locked: username, CNIC, role. Editable: name, contact, bio, specialty fields.
 */
export default function EditDetailsSection({
  profile,
  saving = false,
  saveProfile,
  refresh,
  role,
  isSuperAdmin = false,
  startEditing = false,
}) {
  const [editing, setEditing] = useState(Boolean(startEditing));
  const [form, setForm] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const hydratedKey = React.useRef("");
  const draftReadyRef = React.useRef(false);

  const normalizedRole = normalizeRole(role ?? profile?.role);
  const isAdmin = isAdminRole(normalizedRole, isSuperAdmin);
  const showSpecialty = isServiceProvider(normalizedRole) || Boolean(profile?.domain);
  const showNtn = roleRequiresNtn(normalizedRole, profile || {});
  const showCnicNumber = roleShowsCnicNumber(normalizedRole, profile || {}, isSuperAdmin);
  const usesPlaceholderCnic = roleUsesPlaceholderCnic(normalizedRole, profile || {});
  const draftKey = useMemo(
    () =>
      buildProfileFormDraftKey(
        profile?.userId || profile?.id || localStorage.getItem("userId"),
        normalizedRole,
        "edit-details"
      ),
    [profile?.userId, profile?.id, normalizedRole]
  );

  const hydrateFromProfile = (p) => ({
    firstName: p?.firstName ?? "",
    middleName: p?.middleName ?? "",
    lastName: p?.lastName ?? "",
    email: p?.email ?? "",
    phone: p?.phone ?? "",
    address: p?.address ?? "",
    bio: p?.bio ?? "",
    headline: p?.headline ?? "",
    domain: p?.domain ?? "",
    category: p?.category ?? "",
    ntnNumber: p?.ntnNumber ?? "",
  });

  useEffect(() => {
    if (!profile) return;
    const key = `${String(profile.userId ?? profile.email ?? "me")}|${draftKey}`;
    if (hydratedKey.current === key) return;
    hydratedKey.current = key;
    const fromProfile = hydrateFromProfile(profile);
    const draft = readSessionFormDraft(draftKey);
    setForm(mergeFormWithDraft(fromProfile, draft?.fields));
    if (draft?.fields && Object.keys(draft.fields).length > 0) {
      setEditing(true);
    }
    draftReadyRef.current = true;
  }, [profile, draftKey]);

  useEffect(() => {
    if (startEditing) setEditing(true);
  }, [startEditing]);

  useEffect(() => {
    if (!draftReadyRef.current || !draftKey || !editing) return;
    const timer = window.setTimeout(() => {
      writeSessionFormDraft(draftKey, form);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [form, draftKey, editing]);

  const categoryOptions = useMemo(
    () => PROFILE_CATEGORIES_BY_DOMAIN[form.domain] || [],
    [form.domain]
  );

  const setField = (name, value) => {
    setForm((prev) => {
      if (name === "domain") {
        const allowed = PROFILE_CATEGORIES_BY_DOMAIN[value] || [];
        return {
          ...prev,
          domain: value,
          category: allowed.includes(prev.category) ? prev.category : "",
        };
      }
      return { ...prev, [name]: value };
    });
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    setError("");
    setSuccess("");
  };

  const cancelEdit = () => {
    clearSessionFormDraft(draftKey);
    setForm(hydrateFromProfile(profile));
    setFieldErrors({});
    setError("");
    setSuccess("");
    setEditing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setFieldErrors({});

    const nextErrors = {};
    if (!String(form.email).trim()) nextErrors.email = "Email is required.";
    if (!isAdmin && !String(form.firstName).trim()) {
      nextErrors.firstName = "First name is required.";
    }
    if (!isAdmin && !String(form.lastName).trim()) {
      nextErrors.lastName = "Last name is required.";
    }
    if (isAdmin && !String(form.bio).trim()) {
      nextErrors.bio = "Bio is required.";
    }
    if (Object.keys(nextErrors).length) {
      setFieldErrors(nextErrors);
      return;
    }

    try {
      await saveProfile({
        firstName: form.firstName.trim(),
        middleName: form.middleName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        bio: form.bio.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        cnic: usesPlaceholderCnic ? PLACEHOLDER_CNIC : profile?.cnic ?? "",
        username: profile?.username ?? "",
        headline: form.headline.trim(),
        domain: form.domain,
        category: form.category,
        ntnNumber: form.ntnNumber.trim(),
      });
      clearSessionFormDraft(draftKey);
      setSuccess("Profile updated.");
      setEditing(false);
      await refresh?.({ soft: true });
    } catch (err) {
      const fields = err?.fieldErrors || getApiFieldErrors(err?.cause || err);
      const mapped = {};
      Object.entries(fields || {}).forEach(([k, v]) => {
        const key = String(k).charAt(0).toLowerCase() + String(k).slice(1);
        mapped[key] = v;
      });
      if (Object.keys(mapped).length) setFieldErrors(mapped);
      setError(
        getApiErrorMessage(err?.cause || err, err?.message || "Unable to update profile.")
      );
    }
  };

  if (!profile) {
    return <LoadingInline label="Loading details…" size="sm" />;
  }

  const fieldClass = editing ? inputClass : readOnlyClass;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {!editing ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            {showCnicNumber
              ? "Review your details. Username and CNIC stay locked."
              : "Review your details. Username stays locked."}
          </p>
          <button
            type="button"
            onClick={() => {
              setSuccess("");
              setError("");
              setEditing(true);
            }}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Edit Profile
          </button>
        </div>
      ) : (
        <p className="text-sm text-slate-500">
          {showCnicNumber
            ? "Update allowed fields, then save. Username and CNIC cannot be changed."
            : "Update allowed fields, then save. Username cannot be changed."}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Field
          label="First name"
          required={!isAdmin}
          error={fieldErrors.firstName}
        >
          <input
            value={form.firstName}
            readOnly={!editing}
            onChange={(e) => setField("firstName", e.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field label="Middle name" error={fieldErrors.middleName}>
          <input
            value={form.middleName}
            readOnly={!editing}
            onChange={(e) => setField("middleName", e.target.value)}
            className={fieldClass}
          />
        </Field>
        <Field
          label="Last name"
          required={!isAdmin}
          error={fieldErrors.lastName}
        >
          <input
            value={form.lastName}
            readOnly={!editing}
            onChange={(e) => setField("lastName", e.target.value)}
            className={fieldClass}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Username">
          <input readOnly value={profile?.username || "—"} className={readOnlyClass} />
        </Field>
        {showCnicNumber && (
          <Field label="CNIC">
            <input readOnly value={profile?.cnic || "—"} className={readOnlyClass} />
          </Field>
        )}
      </div>

      <Field label="Email" required error={fieldErrors.email}>
        <input
          type="email"
          value={form.email}
          readOnly={!editing}
          onChange={(e) => setField("email", e.target.value)}
          className={fieldClass}
          autoComplete="email"
        />
      </Field>

      {!isAdmin && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone" error={fieldErrors.phone}>
            <input
              value={form.phone}
              readOnly={!editing}
              onChange={(e) => setField("phone", e.target.value)}
              className={fieldClass}
            />
          </Field>
          <Field label="Address" error={fieldErrors.address}>
            <input
              value={form.address}
              readOnly={!editing}
              onChange={(e) => setField("address", e.target.value)}
              className={fieldClass}
            />
          </Field>
        </div>
      )}

      {showSpecialty && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Domain / specialty" error={fieldErrors.domain}>
            {editing ? (
              <select
                value={form.domain}
                onChange={(e) => setField("domain", e.target.value)}
                className={inputClass}
              >
                <option value="">Select a domain</option>
                {PROFILE_DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            ) : (
              <input readOnly value={form.domain || "—"} className={readOnlyClass} />
            )}
          </Field>
          <Field label="Category" error={fieldErrors.category}>
            {editing ? (
              <select
                value={form.category}
                onChange={(e) => setField("category", e.target.value)}
                disabled={!form.domain}
                className={`${inputClass} disabled:bg-slate-50`}
              >
                <option value="">
                  {form.domain ? "Select a category" : "Select a domain first"}
                </option>
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            ) : (
              <input readOnly value={form.category || "—"} className={readOnlyClass} />
            )}
          </Field>
        </div>
      )}

      {showNtn && (
        <Field label="NTN number" error={fieldErrors.ntnNumber}>
          <input
            value={form.ntnNumber}
            readOnly={!editing}
            onChange={(e) => setField("ntnNumber", e.target.value)}
            className={fieldClass}
          />
        </Field>
      )}

      {(showSpecialty || isAdmin) && (
        <Field label="Headline" error={fieldErrors.headline}>
          <input
            value={form.headline}
            readOnly={!editing}
            onChange={(e) => setField("headline", e.target.value)}
            className={fieldClass}
            placeholder="Short tagline"
          />
        </Field>
      )}

      <Field label="Bio" required={isAdmin} error={fieldErrors.bio}>
        <textarea
          rows={4}
          value={form.bio}
          maxLength={500}
          readOnly={!editing}
          onChange={(e) => setField("bio", e.target.value)}
          className={fieldClass}
          placeholder="Write a short introduction about yourself..."
        />
        {editing && (
          <p className="mt-1 text-xs text-slate-400">{form.bio.length}/500</p>
        )}
      </Field>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-emerald-700">{success}</p>}

      {editing && (
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
          <button
            type="button"
            onClick={cancelEdit}
            disabled={saving}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      )}
    </form>
  );
}

function Field({ label, required, error, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-900">
        {label}
        {required ? <span className="text-red-500"> *</span> : null}
      </label>
      {children}
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
