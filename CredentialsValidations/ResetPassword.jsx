import React, { useState } from "react";
import { Link, useNavigate, useSearchParams, useLocation } from "react-router-dom";
import {
  getApiErrorMessage,
  getAuthFlowErrorMessage,
  loginUser,
  resetPassword,
} from "../src/api/authApi";
import { fetchDashboardMe } from "../src/api/dashboardApi";
import AuthPageShell from "../src/components/ui/AuthPageShell";
import LoadingScreen from "../Constants/LoadingScreen";
import { useAuthExit } from "../src/hooks/useAuthExit";
import { authLinkState } from "../src/utils/authReturn";
import {
  applyLoginSession,
  clearAuthSession,
  getPostAuthRoute,
  persistDashboardSession,
} from "../src/utils/authSession";
import { readProfileCompletionFlag } from "../src/utils/profileRequirements";
import {
  getPasswordStrength,
  PASSWORD_STRENGTH_COLORS,
  validatePassword,
} from "../src/utils/passwordValidation";
import PasswordRulesPopup, {
  PasswordRulesInfoButton,
} from "../src/components/ui/PasswordRulesPopup";

const inputClass =
  "w-full px-4 py-3 bg-slate-50 text-gray-900 placeholder-gray-400 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:bg-white transition duration-200";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const exitAuth = useAuthExit();
  const [searchParams] = useSearchParams();

  const email = searchParams.get("email") ?? "";
  const sessionId = searchParams.get("sessionId") ?? "";

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState("");
  const [rulesOpen, setRulesOpen] = useState(false);

  const strength = getPasswordStrength(password);
  const hasValidLink = Boolean(email && sessionId);

  const completeLogin = async (newPassword) => {
    setSigningIn(true);

    try {
      const data = await loginUser({
        username: email,
        password: newPassword,
      });

      clearAuthSession();
      applyLoginSession(data);

      if (data.requiresPasswordChange) {
        navigate("/setup-password", { replace: true });
        return;
      }

      const dashboard = await fetchDashboardMe();
      const session = persistDashboardSession({
        role: dashboard.role ?? data.role,
        isSuperAdmin: dashboard.isSuperAdmin ?? data.isSuperAdmin,
        dashboardRoute: dashboard.dashboardRoute,
        username: dashboard.username ?? data.username ?? email,
        redirectTo: dashboard.redirectTo,
        requiresProfileCompletion: readProfileCompletionFlag(dashboard),
      });

      navigate(
        getPostAuthRoute({
          ...data,
          ...session,
          requiresProfileCompletion: session.requiresProfileCompletion,
          profileCompletionRequired: session.requiresProfileCompletion,
        }),
        { replace: true }
      );
    } catch (loginErr) {
      console.error("Auto-login after reset failed:", loginErr?.response?.data ?? loginErr);
      navigate("/login", {
        replace: true,
        state: {
          ...authLinkState(location),
          resetSuccess: true,
          message: "Password updated. Please sign in with your new password.",
        },
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validatePassword(password);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      await resetPassword({
        email,
        sessionId,
        newPassword: password,
      });

      await completeLogin(password);
    } catch (err) {
      console.error("Reset password error:", err?.response?.data ?? err);
      setError(
        getAuthFlowErrorMessage(
          err,
          getApiErrorMessage(err, "Unable to reset password. Please verify your email code again.")
        )
      );
      setLoading(false);
    }
  };

  if (signingIn) {
    return <LoadingScreen fullScreen message="Signing you in…" />;
  }

  return (
    <AuthPageShell onClose={exitAuth} maxWidthClass="max-w-lg">
      {!hasValidLink ? (
        <div className="text-center py-4">
          <div className="w-14 h-14 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5 border border-red-200">
            <span className="text-xl font-bold">!</span>
          </div>
          <h1 className="text-xl font-bold text-blue-950 tracking-tight">
            Invalid reset link
          </h1>
          <p className="text-gray-500 text-sm mt-2 leading-relaxed max-w-sm mx-auto">
            This password reset session is missing or expired. Request a new code to continue.
          </p>
          <Link
            to="/forgot-password"
            state={authLinkState(location)}
            className="inline-block mt-6 text-sm font-semibold text-blue-600 hover:text-blue-500 hover:underline transition"
          >
            Request new code
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col items-center justify-center gap-2 mb-6">
            <img
              src="/images/upstart-logo.png"
              alt="Upstart"
              className="h-16 sm:h-20 w-auto object-contain"
            />
          </div>

          <div className="flex w-full min-w-0 flex-col items-center text-center mb-8 gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-blue-950 tracking-tight">
              Setup new password
            </h1>
            <p className="flex w-full min-w-0 items-center justify-center whitespace-nowrap text-[clamp(0.68rem,2.35vw,0.875rem)] leading-snug text-gray-500">
              <span>
                Choose a strong password for{" "}
                <span className="font-medium text-gray-700">{email}</span>
              </span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
              >
                New password
              </label>
              <div className="flex items-center gap-2">
                <div className="relative min-w-0 flex-1">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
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
              {loading ? "Saving password…" : "Set password & continue"}
            </button>
          </form>
        </>
      )}

      <div className="mt-8 text-center border-t border-gray-100 pt-6">
        <Link
          to="/login"
          state={authLinkState(location)}
          className="text-sm font-semibold text-blue-600 hover:text-blue-500 transition inline-flex items-center gap-1.5"
        >
          <span>←</span>
          Back to sign in
        </Link>
      </div>

      <PasswordRulesPopup open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </AuthPageShell>
  );
}
