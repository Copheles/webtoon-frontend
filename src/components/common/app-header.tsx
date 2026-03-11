import { Link, useLocation } from "react-router-dom";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Button } from "@/components/ui/button";
import { Search, LogOut, User, Settings } from "lucide-react";
import { useLogoutMutation } from "@/features/auth/auth.hooks";
import {
  selectCurrentUser,
  selectIsAuthenticated,
} from "@/features/auth/auth.selectors";
import { getAvatarUrl } from "@/features/profile/profile.api";
import { useAppSelector } from "@/store/hooks";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AppHeader() {
  const location = useLocation();
  const user = useAppSelector(selectCurrentUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const logoutMutation = useLogoutMutation();

  const requestedRedirect = `${location.pathname}${location.search}`;
  const safeRedirect =
    requestedRedirect.startsWith("/login") ||
    requestedRedirect.startsWith("/register")
      ? "/"
      : requestedRedirect;

  const userInitials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur-xl">
      <div className="relative mx-auto flex h-20 max-w-7xl items-center justify-between px-4 lg:px-8">
        {/* Left: Logo on mobile, Nav on desktop */}
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="flex flex-col transition-opacity hover:opacity-80 md:hidden"
          >
            <span className="relative pb-1 pr-1 font-black italic leading-tight tracking-tighter text-lg text-primary">
              BLUE SKY
              <span className="absolute -bottom-0.5 left-0 h-0.5 w-8 bg-primary/80 rounded-full" />
            </span>
            <span className="text-[9px] font-bold tracking-[0.3em] text-muted-foreground uppercase">
              MMW
            </span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <Link
              to="/"
              className="text-muted-foreground transition-colors hover:text-primary"
            >
              Browse
            </Link>
            <Link
              to="/latest"
              className="text-muted-foreground transition-colors hover:text-primary"
            >
              Latest
            </Link>
          </nav>
        </div>

        {/* Center: Logo on desktop only */}
        <Link
          to="/"
          className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 transition-opacity hover:opacity-80 md:block"
        >
          <div className="flex flex-col items-center">
            <h1 className="relative pb-1.5 pr-1 font-black italic leading-normal tracking-tighter text-xl sm:text-2xl text-primary">
              BLUE SKY
              <span className="absolute -bottom-0.5 left-0 h-0.5 w-10 bg-primary/80 rounded-full" />
            </h1>
            <span className="text-[10px] font-bold tracking-[0.35em] text-muted-foreground uppercase">
              MMW
            </span>
          </div>
        </Link>

        {/* Right Section: Actions */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="text-muted-foreground">
            <Search className="h-5 w-5" />
          </Button>

          <ThemeToggle />

          <div className="ml-1 h-6 w-px bg-border/60" />

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-9 w-9 rounded-full p-0  transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Avatar className="h-9 w-9 border border-border/50">
                    {user?.avatarUrl ? (
                      <AvatarImage
                        src={getAvatarUrl(user.id)}
                        alt={user.name ?? "Avatar"}
                      />
                    ) : null}
                    <AvatarFallback className="bg-primary/5 text-xs font-semibold">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-56 mt-2 bg-popover"
                align="end"
                forceMount
              >
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {user?.name || user?.email || "Account"}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  asChild
                  className="text-foreground focus:bg-accent focus:text-accent-foreground"
                >
                  <Link to="/profile" className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    <span>My Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  asChild
                  className="text-foreground focus:bg-accent focus:text-accent-foreground"
                >
                  <Link to="/settings" className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer"
                  disabled={logoutMutation.isPending}
                  onSelect={(e) => {
                    e.preventDefault();
                    logoutMutation.mutate();
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>
                    {logoutMutation.isPending ? "Signing out..." : "Sign out"}
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                asChild
                variant="ghost"
                className="hidden sm:flex h-9 px-4"
              >
                <Link
                  to={`/login?redirect=${encodeURIComponent(safeRedirect)}`}
                >
                  Login
                </Link>
              </Button>
              <Button asChild size="sm" className="h-9 rounded-full px-5">
                <Link
                  to={`/register?redirect=${encodeURIComponent(safeRedirect)}`}
                >
                  Sign Up
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
