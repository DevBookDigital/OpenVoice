import { useConvexAuth } from "convex/react";
import { Loader2 } from "lucide-react";
import { Navigate, Outlet } from "react-router-dom";

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <div className="size-12 rounded-2xl bg-gradient-to-br from-primary to-chart-4 flex items-center justify-center">
          <span className="text-white font-black text-lg">O</span>
        </div>
        <Loader2 className="size-5 animate-spin text-primary" />
      </div>
    </div>
  );
}

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useConvexAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
