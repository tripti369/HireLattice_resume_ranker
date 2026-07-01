import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ isSignedIn, role, requiredRole, children }) {
  if (!isSignedIn) return <Navigate to="/sign-in" replace />;
  if (requiredRole && role !== requiredRole) {
    return <Navigate to={role === "recruiter" ? "/recruiter/dashboard" : "/candidate/dashboard"} replace />;
  }
  return children;
}
