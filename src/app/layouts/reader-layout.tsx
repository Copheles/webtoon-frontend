import { Outlet } from "react-router-dom";
import { AppBootstrap } from "@/app/app-bootstrap";

/**
 * Minimal layout for the chapter reader - full viewport, no main header.
 * Used for immersive webtoon-style reading.
 */
export function ReaderLayout() {
  return (
    <div className="fixed inset-0 flex flex-col bg-background">
      <AppBootstrap />
      <Outlet />
    </div>
  );
}
