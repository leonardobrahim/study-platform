import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { BrandLogo } from "./ui/BrandLogo";

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div
        role="status"
        className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50"
      >
        <BrandLogo size={52} className="animate-pulse" />
        <p className="text-sm font-semibold text-gray-500">
          Preparando a sua trilha...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
