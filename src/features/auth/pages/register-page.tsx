import { Navigate, useSearchParams } from "react-router-dom";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { RegisterForm } from "@/features/auth/components/register-form";
import {
  selectAuthHydrated,
  selectIsAuthenticated,
} from "@/features/auth/auth.selectors";
import { useAppSelector } from "@/store/hooks";

export function RegisterPage() {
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

  const loginHref = `/login?redirect=${encodeURIComponent(redirectTo)}`;

  return (
    <AuthShell
      title="Create your account"
      description="Register once, then unlock chapter reading."
      alternateCta="Already have an account? Login"
      alternateHref={loginHref}
    >
      <RegisterForm redirectTo={redirectTo} />
    </AuthShell>
  );
}
