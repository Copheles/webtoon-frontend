import { Link, Navigate, useSearchParams } from "react-router-dom";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";
import {
  selectAuthHydrated,
  selectIsAuthenticated,
} from "@/features/auth/auth.selectors";
import { useAppSelector } from "@/store/hooks";

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const requestedRedirect = searchParams.get("redirect");
  const redirectTo =
    requestedRedirect &&
    !requestedRedirect.startsWith("/login") &&
    !requestedRedirect.startsWith("/register")
      ? requestedRedirect
      : "/";
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const hydrated = useAppSelector(selectAuthHydrated);

  if (hydrated && isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const registerHref = `/register?redirect=${encodeURIComponent(redirectTo)}`;

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to continue reading chapters."
      alternateCta="Need an account? Register"
      alternateHref={registerHref}
    >
      <LoginForm redirectTo={redirectTo} />
      <p className="text-center text-xs text-muted-foreground">
        Browse webtoons freely on the{" "}
        <Link className="text-primary hover:underline" to="/">
          home page
        </Link>
        .
      </p>
    </AuthShell>
  );
}
