/**
 * @deprecated Legacy dual-router shell. Active routing lives in `src/App.jsx`
 * (`/dashboard/*` → `Dashboard`). Kept only so old imports do not crash.
 * Do not wire new features here.
 */
import { Navigate } from "react-router-dom";
import { resolveHomeDashboardRoute } from "../utils/authSession";

export default function AppRoutes() {
  return <Navigate to={resolveHomeDashboardRoute()} replace />;
}
