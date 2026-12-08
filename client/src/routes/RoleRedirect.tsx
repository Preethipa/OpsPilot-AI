
import { Navigate } from "react-router-dom";

import { useAppSelector } from "../store/hooks";

function RoleRedirect() {
  const { user, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case "admin":
      return <Navigate to="/admin/dashboard" replace />;

    case "manager":
      return <Navigate to="/manager/dashboard" replace />;

    case "technician":
      return <Navigate to="/technician/dashboard" replace />;

    default:
      return <Navigate to="/login" replace />;
  }
}

export default RoleRedirect;
