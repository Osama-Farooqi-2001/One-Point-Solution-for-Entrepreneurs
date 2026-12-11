import { Navigate } from "react-router-dom";
import { getDashboardByRole } from "../utils/dashboardUtils";
import { hasAuthToken, isPasswordSetupRequired } from "../utils/authSession";

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = hasAuthToken() || localStorage.getItem("token");
  const role = (localStorage.getItem("role") ?? "").replace(/"/g, "").trim();

  if (!token) return <Navigate to="/login" replace />;

  // Temp-password users must finish setup before any protected page
  if (isPasswordSetupRequired()) {
    return <Navigate to="/setup-password" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={getDashboardByRole(role)} replace />;
  }

  return children;
}
