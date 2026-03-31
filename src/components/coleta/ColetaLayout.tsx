import { Outlet } from "react-router-dom";
import { ColetaSidebar } from "./ColetaSidebar";
import { AuthGuard } from "@/components/AuthGuard";

export function ColetaLayout() {
  return (
    <AuthGuard>
      <div className="flex min-h-screen w-full bg-background">
        <ColetaSidebar />
        <main className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </AuthGuard>
  );
}
