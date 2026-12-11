import React, { useState } from "react";
import { changePassword, getAuthFlowErrorMessage } from "../../../src/api/authApi";
import {
  getPasswordStrength,
  PASSWORD_STRENGTH_COLORS,
  validateNewPassword,
} from "../../../src/utils/passwordValidation";
import PasswordRulesPopup, {
  PasswordRulesInfoButton,
} from "../../../src/components/ui/PasswordRulesPopup";

const inputClass =
  "w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function EditPasswordSection() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [rulesOpen, setRulesOpen] = useState(false);
  const strength = getPasswordStrength(newPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!oldPassword.trim()) {
      setError("Old password is required.");
      return;
    }

    const validationError = validateNewPassword(newPassword, confirmPassword);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      await changePassword({
        currentPassword: oldPassword,
        newPassword,
        confirmPassword,
        email: localStorage.getItem("username") || undefined,
      });
      setSuccess("Password updated successfully.");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(
        getAuthFlowErrorMessage(err, "Unable to change password. Check your old password.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-900">Old password</label>
        <input
          type={show ? "text" : "password"}
          value={oldPassword}
          onChange={(e) => {
            setOldPassword(e.target.value);
            setError("");
          }}
          className={inputClass}
          autoComplete="current-password"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-900">New password</label>
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <input
              type={show ? "text" : "password"}
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setError("");
              }}
              className={`${inputClass} pr-16`}
              autoComplete="new-password"
              placeholder="Create a strong password"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-blue-600"
            >
              {show ? "HIDE" : "SHOW"}
            </button>
          </div>
          <PasswordRulesInfoButton onOpen={() => setRulesOpen(true)} />
        </div>
        {newPassword && (
          <div className="mt-2">
            <div className="mb-1 flex gap-1">
              {[1, 2, 3, 4].map((bar) => (
                <div
                  key={bar}
                  className={`h-1 flex-1 rounded-full ${
                    bar <= strength.level
                      ? PASSWORD_STRENGTH_COLORS[strength.level]
                      : "bg-slate-200"
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-slate-500">Strength: {strength.label}</p>
          </div>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-900">
          Confirm password
        </label>
        <input
          type={show ? "text" : "password"}
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            setError("");
          }}
          className={inputClass}
          autoComplete="new-password"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-emerald-700">{success}</p>}

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
      >
        {loading ? "Updating..." : "Update password"}
      </button>

      <PasswordRulesPopup open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </form>
  );
}
