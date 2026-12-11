import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { changePassword, getAuthFlowErrorMessage } from "../src/api/authApi";
import { fetchDashboardMe } from "../src/api/dashboardApi";
import AuthPageShell from "../src/components/ui/AuthPageShell";
import AppIcon from "../src/components/ui/AppIcon";
import { useAuthExit } from "../src/hooks/useAuthExit";
import { authLinkState } from "../src/utils/authReturn";
import {
  clearPasswordSetupRequired,
  clearPendingCurrentPassword,
  getPostAuthRoute,
  hasAuthToken,
  isPasswordSetupRequired,
  peekPendingCurrentPassword,
  persistDashboardSession,
  resolveHomeDashboardRoute,
  setProfileCompletionRequired,
  takePendingCurrentPassword,
} from "../src/utils/authSession";
import { readProfileCompletionFlag } from "../src/utils/profileRequirements";
import {
  getPasswordStrength,
  PASSWORD_STRENGTH_COLORS,
  validateNewPassword,
} from "../src/utils/passwordValidation";
import PasswordRulesPopup, {
  PasswordRulesInfoButton,
} from "../src/components/ui/PasswordRulesPopup";

const inputClass =
  "w-full px-4 py-3 bg-slate-50 text-gray-900 placeholder-gray-400 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:bg-white transition duration-200";

/**
 * First-login password setup after temporary password sign-in.
 * UI: new password + confirm only. Current (temp) password is taken from
 * login memory — never re-asked on this page.
 */
export default function SetupPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const exitAuth = useAuthExit();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [rulesOpen, setRulesOpen] = useState(false);

  const strength = getPasswordStrength(password);

  useEffect(() => {
    if (!hasAuthToken()) {
      navigate("/login", {
        replace: true,
        state: {
          ...authLinkState(location),
          message: "Sign in with your temporary password to continue setup.",
        },
      });
      return;
    }

    if (!isPasswordSetupRequired()) {
      navigate(resolveHomeDashboardRoute(), { replace: true });
      return;
    }

    // Temp password must come from the login step (in-memory). If the page was
    // refreshed, ask them to sign in again — never show an old-password field.
    if (!peekPendingCurrentPassword()) {
      localStorage.clear();
      clearPendingCurrentPassword();
      navigate("/login", {
        replace: true,
        state: {
          ...authLinkState(location),
          message:
            "Please sign in again with your temporary password to set a new one.",
        },
      });
    }
  }, [navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldError("");

    const validationError = validateNewPassword(password, confirmPassword);
    if (validationError) {
      setFieldError(validationError);
      return;
    }

    const current = peekPendingCurrentPassword();
    if (!current) {
      localStorage.clear();
      clearPendingCurrentPassword();
      navigate("/login", {
        replace: true,
        state: {
          ...authLinkState(location),
          message:
            "Please sign in again with your temporary password to set a new one.",
        },
      });
      return;
    }

    setLoading(true);

    try {
      await changePassword({
        currentPassword: current,
        newPassword: password,
        confirmPassword,
        email: localStorage.getItem("username") || undefined,
      });

      takePendingCurrentPassword();
      clearPasswordSetupRequired();

      try {
        const dashboard = await fetchDashboardMe();
        const completionRequired = readProfileCompletionFlag(dashboard);
        setProfileCompletionRequired(completionRequired);
        const session = persistDashboardSession({
          role: dashboard.role,
          isSuperAdmin: dashboard.isSuperAdmin,
          dashboardRoute: dashboard.dashboardRoute,
          redirectTo: dashboard.redirectTo,
          requiresProfileCompletion: completionRequired,
        });
        navigate(
          getPostAuthRoute({
            ...session,
            requiresProfileCompletion: session.requiresProfileCompletion,
            profileCompletionRequired: session.requiresProfileCompletion,
          }),
          { replace: true }
        );
      } catch {
        navigate(getPostAuthRoute(), { replace: true });
      }
    } catch (err) {
      setError(
        getAuthFlowErrorMessage(
          err,
          "Unable to set your password. Please try again or sign in with your temporary password."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPageShell onClose={exitAuth}>
      <div className="flex justify-center mb-6">
        <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/20">
          <AppIcon name="lock" size="md" className="text-white" />
        </div>
      </div>

      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-blue-950 tracking-tight">
          Setup new password
        </h1>
        <p className="text-gray-500 text-sm mt-2 leading-relaxed max-w-sm mx-auto">
          Create a permanent password, then continue into Upstart.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="newPassword"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            New password
          </label>
          <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <input
                id="newPassword"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                  setFieldError("");
                }}
                placeholder="Create a strong password"
                className={`${inputClass} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition text-xs font-semibold"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <PasswordRulesInfoButton onOpen={() => setRulesOpen(true)} />
          </div>

          {password && (
            <div className="mt-2">
              <div className="flex gap-1 mb-1">
                {[1, 2, 3, 4].map((bar) => (
                  <div
                    key={bar}
                    className={`h-1 flex-1 rounded-full transition-colors ${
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
          <label
            htmlFor="confirmPassword"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Confirm password
          </label>
          <input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setError("");
              setFieldError("");
            }}
            placeholder="Re-enter your password"
            className={inputClass}
          />
          {fieldError && (
            <p className="mt-1.5 text-xs text-red-600">{fieldError}</p>
          )}
        </div>

        {error && (
          <div className="flex gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            <span className="shrink-0">!</span>
            <p>{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold py-3 px-4 rounded-xl transition shadow-md"
        >
          {loading ? "Saving password..." : "Set password & continue"}
        </button>
      </form>

      <div className="mt-7 pt-1">
        <Link
          to="/login"
          state={authLinkState(location)}
          onClick={() => {
            localStorage.clear();
            clearPendingCurrentPassword();
          }}
          className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          Back to sign in
        </Link>
      </div>

      <PasswordRulesPopup open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </AuthPageShell>
  );
}
