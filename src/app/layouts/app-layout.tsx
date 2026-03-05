import { Outlet } from "react-router-dom";
import { AppBootstrap } from "@/app/app-bootstrap";
import { AppHeader } from "@/components/common/app-header";

export function AppLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppBootstrap />
      <AppHeader />
      <main className="mx-auto w-full max-w-7xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
