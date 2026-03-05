import { Link, useLocation } from "react-router-dom";
import { BrandLogo } from "@/components/common/brand-logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Button } from "@/components/ui/button";
import { useLogoutMutation } from "@/features/auth/auth.hooks";
import {
  selectCurrentUser,
  selectIsAuthenticated,
} from "@/features/auth/auth.selectors";
import { useAppSelector } from "@/store/hooks";

export function AppHeader() {
  const location = useLocation();
  const user = useAppSelector(selectCurrentUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const logoutMutation = useLogoutMutation();
  const requestedRedirect = `${location.pathname}${location.search}`;
  const safeRedirect =
    requestedRedirect.startsWith("/login") || requestedRedirect.startsWith("/register")
      ? "/"
      : requestedRedirect;

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="inline-flex items-center gap-3">
          <BrandLogo className="h-12" />
          <span className="hidden text-xs text-muted-foreground sm:block">
            Browse free, login to read chapters
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {isAuthenticated ? (
            <>
              <span className="hidden text-sm text-muted-foreground md:block">
                {user?.name?.trim() || user?.email}
              </span>
              <Button
                type="button"
                variant="outline"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
              >
                {logoutMutation.isPending ? "Signing out..." : "Logout"}
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link to={`/login?redirect=${encodeURIComponent(safeRedirect)}`}>
                  Login
                </Link>
              </Button>
              <Button asChild>
                <Link to={`/register?redirect=${encodeURIComponent(safeRedirect)}`}>
                  Register
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
