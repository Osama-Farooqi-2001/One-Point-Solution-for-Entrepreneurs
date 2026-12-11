import React, { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { LoadingInline } from "../../../Constants/LoadingScreen";
import UserAvatar from "../../../src/components/ui/UserAvatar";
import VerificationStatusBadge from "../../../src/components/ui/VerificationStatusBadge";
import ConfirmDialog from "../../../src/components/ui/ConfirmDialog";
import { Alert, AlertDescription, AlertTitle } from "../../../src/components/ui/Alert";
import { useToast } from "../../../src/components/ui/ToastProvider";
import RejectVerificationModal from "../../components/verification/RejectVerificationModal";
import VerificationDocumentsModal from "../../components/verification/VerificationDocumentsModal";
import RejectionHistoryPanel from "../../components/verification/RejectionHistoryPanel";
import {
  fetchAdminUserProfile,
  updateAdminUserProfile,
} from "../../../src/api/profilesApi";
import {
  approveVerification,
  rejectVerification,
} from "../../../src/api/verificationApi";
import { getApiErrorMessage } from "../../../src/api/authApi";
import { buildProfileUpdatePayload } from "../../../src/utils/profileUtils";
import AuthenticatedDocumentLink from "../../../src/components/ui/AuthenticatedDocumentLink";
import { roleRequiresNtn } from "../../../src/utils/profileRequirements";
import {
  resolveVerificationStatus,
  VERIFICATION_STATUS,
} from "../../../src/utils/verificationStatus";
import { VIEW_KEYS } from "../../constants/views";

const inputClass =
  "w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function AdminUserProfileView({
  userId,
  navigateToView,
  onStatsRefresh,
}) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [rejectOpen, setRejectOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [form, setForm] = useState({});
  const { showToast } = useToast();

  const load = async () => {
    if (!userId) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchAdminUserProfile(userId);
      setProfile(data);
      setForm({
        firstName: data.firstName ?? "",
        middleName: data.middleName ?? "",
        lastName: data.lastName ?? "",
        email: data.email ?? "",
        phone: data.phone ?? "",
        address: data.address ?? "",
        cnic: data.cnic ?? "",
        ntnNumber: data.ntnNumber ?? "",
        username: data.username ?? "",
      });
    } catch (err) {
      setProfile(null);
      setError(getApiErrorMessage(err, "Unable to load user profile."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  if (!userId) {
    return <p className="py-10 text-center text-slate-500">No user selected.</p>;
  }

  const status = resolveVerificationStatus(profile || {});
  const showNtn = roleRequiresNtn(profile?.role, profile);
  const canVerify =
    status === VERIFICATION_STATUS.UNVERIFIED ||
    status === VERIFICATION_STATUS.REJECTED;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const updated = await updateAdminUserProfile(
        userId,
        buildProfileUpdatePayload(form)
      );
      setProfile(updated);
      setEditing(false);
      showToast({ title: "Profile updated" });
    } catch (err) {
      const msg = getApiErrorMessage(err, "Unable to save profile.");
      setError(msg);
      showToast({ title: "Save failed", description: msg, tone: "error" });
    } finally {
      setSaving(false);
    }
  };

  const refreshDashboardCounts = () => {
    onStatsRefresh?.();
    window.dispatchEvent(new CustomEvent("dashboard:stats-refresh"));
  };

  const handleApprove = async () => {
    setBusy(true);
    setError("");
    setVerifyOpen(false);
    try {
      await approveVerification(userId, "Approved");
      await load();
      refreshDashboardCounts();
      showToast({ title: "User verified" });
    } catch (err) {
      const msg = getApiErrorMessage(err, "Verification failed.");
      setError(msg);
      showToast({ title: "Verification failed", description: msg, tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async (reason) => {
    setBusy(true);
    setError("");
    try {
      await rejectVerification(userId, reason);
      setRejectOpen(false);
      await load();
      refreshDashboardCounts();
      showToast({ title: "User rejected", tone: "warning" });
    } catch (err) {
      const msg = getApiErrorMessage(err, "Rejection failed.");
      setError(msg);
      showToast({ title: "Rejection failed", description: msg, tone: "error" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="User Profile"
        icon="user"
        subtitle=""
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => navigateToView?.(VIEW_KEYS.USERS)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Back to Manage Users
        </button>
      </div>

      {error ? (
        <Alert variant="error" className="mb-4">
          <AlertTitle>Something went wrong</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <ConfirmDialog
        open={verifyOpen}
        title="Verify user?"
        message="Mark this account as verified."
        confirmLabel="Verify"
        busy={busy}
        onConfirm={handleApprove}
        onCancel={() => setVerifyOpen(false)}
      />

      {loading ? (
        <LoadingInline label="Loading profile…" />
      ) : !profile ? (
        <p className="py-10 text-slate-500">User not found.</p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-4">
            <UserAvatar user={profile} size="xl" />
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold text-slate-900">
                {profile.displayName || profile.username}
              </h2>
              <VerificationStatusBadge status={status} />
            </div>
            <p className="mt-1 text-sm capitalize text-slate-500">{profile.role || "—"}</p>
            <dl className="mt-5 space-y-3 text-sm">
              <Info label="Email" value={profile.email || "—"} />
              <Info label="Phone" value={profile.phone || "—"} />
              <Info label="CNIC" value={profile.cnic || "—"} />
              {showNtn && <Info label="NTN" value={profile.ntnNumber || "—"} />}
            </dl>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setDocsOpen(true)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                View Documents
              </button>
              <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                {editing ? "Cancel edit" : "Edit Profile"}
              </button>
            </div>

            {canVerify && (
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setVerifyOpen(true)}
                  className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                >
                  Verify
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setRejectOpen(true)}
                  className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            )}
          </section>

          <section className="space-y-5 lg:col-span-8">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-semibold text-slate-900">Verification</h3>
              <div className="mt-3 space-y-2 text-sm text-slate-700">
                <p>
                  Status: <VerificationStatusBadge status={status} />
                </p>
                {status === VERIFICATION_STATUS.VERIFIED && (
                  <>
                    <p>
                      Verified Date:{" "}
                      <span className="font-medium">
                        {profile.verifiedDate
                          ? new Date(profile.verifiedDate).toLocaleString()
                          : "—"}
                      </span>
                    </p>
                    <p>
                      Verified By:{" "}
                      <span className="font-medium">{profile.verifiedBy || "—"}</span>
                    </p>
                  </>
                )}
                {status === VERIFICATION_STATUS.REJECTED && profile.rejectionReason && (
                  <p className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-red-800">
                    Latest reason: {profile.rejectionReason}
                  </p>
                )}
              </div>

              {(profile.cnicFrontUrl ||
                profile.cnicBackUrl ||
                profile.ntnDocumentUrl) && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {profile.cnicFrontUrl && (
                    <DocLink label="CNIC Front" url={profile.cnicFrontUrl} />
                  )}
                  {profile.cnicBackUrl && (
                    <DocLink label="CNIC Back" url={profile.cnicBackUrl} />
                  )}
                  {profile.ntnDocumentUrl && (
                    <DocLink label="NTN Document" url={profile.ntnDocumentUrl} />
                  )}
                </div>
              )}
            </div>

            {status === VERIFICATION_STATUS.REJECTED && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-3 text-base font-semibold text-slate-900">
                  Rejection history
                </h3>
                <RejectionHistoryPanel userId={userId} />
              </div>
            )}

            {editing && (
              <form
                onSubmit={handleSave}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
              >
                <h3 className="text-base font-semibold text-slate-900">Edit profile</h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  <EditField label="First name" name="firstName" form={form} setForm={setForm} />
                  <EditField label="Middle name" name="middleName" form={form} setForm={setForm} />
                  <EditField label="Last name" name="lastName" form={form} setForm={setForm} />
                </div>
                <EditField label="Email" name="email" form={form} setForm={setForm} />
                <EditField label="Phone" name="phone" form={form} setForm={setForm} />
                <EditField label="Address" name="address" form={form} setForm={setForm} />
                <EditField label="CNIC" name="cnic" form={form} setForm={setForm} />
                {showNtn && (
                  <EditField label="NTN" name="ntnNumber" form={form} setForm={setForm} />
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </form>
            )}
          </section>
        </div>
      )}

      {rejectOpen && (
        <RejectVerificationModal
          userLabel={profile?.username || profile?.email}
          submitting={busy}
          onClose={() => setRejectOpen(false)}
          onConfirm={handleReject}
        />
      )}
      {docsOpen && (
        <VerificationDocumentsModal
          userId={userId}
          userLabel={profile?.username || profile?.email}
          seedProfile={profile}
          onClose={() => setDocsOpen(false)}
        />
      )}
    </>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-0.5 break-all font-medium text-slate-800">{value}</dd>
    </div>
  );
}

function DocLink({ label, url }) {
  if (!url) return null;
  return (
    <AuthenticatedDocumentLink
      href={url}
      className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
    >
      {label}
    </AuthenticatedDocumentLink>
  );
}

function EditField({ label, name, form, setForm }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-slate-600">{label}</label>
      <input
        className={inputClass}
        value={form[name] ?? ""}
        onChange={(e) => setForm((prev) => ({ ...prev, [name]: e.target.value }))}
      />
    </div>
  );
}
