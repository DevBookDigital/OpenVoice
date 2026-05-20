import { useConvexAuth } from "convex/react";
import { ArrowRight } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { APP_NAME } from "@/lib/constants";
import { Button } from "./ui/button";

export function Header() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const location = useLocation();

  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/signup";

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl">
      <div className="container">
        <div className="flex h-16 items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-bold text-lg hover:opacity-80 transition-opacity"
          >
            <div className="size-8 rounded-xl bg-gradient-to-br from-primary to-chart-4 flex items-center justify-center">
              <span className="text-white font-black text-sm">O</span>
            </div>
            <span className="bg-gradient-to-r from-primary to-chart-4 bg-clip-text text-transparent">
              {APP_NAME}
            </span>
          </Link>

          <nav className="flex items-center gap-2">
            {isLoading ? null : isAuthenticated ? (
              <Button size="sm" className="rounded-full" asChild>
                <Link to="/feed">
                  Open App
                  <ArrowRight className="size-4 ml-1" />
                </Link>
              </Button>
            ) : (
              !isAuthPage && (
                <>
                  <Button variant="ghost" size="sm" className="rounded-full" asChild>
                    <Link to="/login">Sign In</Link>
                  </Button>
                  <Button size="sm" className="rounded-full" asChild>
                    <Link to="/signup">Join Free</Link>
                  </Button>
                </>
              )
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
