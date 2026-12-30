import { Navigate, useLocation } from "react-router-dom";

function CheckAuth({
  isAuthenticated,
  user,
  children,
  requireAuth = false,
  adminOnly = false,
}) {
  const location = useLocation();
  const currentPath = location.pathname;

  // Root path handling
  if (currentPath === "/") {
    if (!isAuthenticated) {
      return <Navigate to="/shop/home" replace />;
    }

    return user?.role === "admin" ? (
      <Navigate to="/admin/dashboard" replace />
    ) : (
      <Navigate to="/shop/home" replace />
    );
  }

  // Login and Register page handling
  const isAuthPage =
    currentPath.includes("/login") || currentPath.includes("/register");

  if (isAuthenticated && isAuthPage) {
    return user?.role === "admin" ? (
      <Navigate to="/admin/dashboard" replace />
    ) : (
      <Navigate to="/shop/home" replace />
    );
  }

  // Admin-only routes
  if (adminOnly) {
    if (!isAuthenticated) {
      return <Navigate to="/auth/login" replace />;
    }

    if (user?.role !== "admin") {
      return <Navigate to="/unauth-page" replace />;
    }
  }

  // Authenticated user required
  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  // Admin cannot access protected customer pages
  if (requireAuth && isAuthenticated && user?.role === "admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <>{children}</>;
}

export default CheckAuth;
