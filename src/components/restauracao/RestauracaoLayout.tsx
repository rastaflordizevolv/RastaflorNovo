import { Outlet } from "react-router-dom";
import { RestauracaoSidebar } from "./RestauracaoSidebar";
import { AuthGuard } from "@/components/AuthGuard";

export function RestauracaoLayout() {
  return (
    <AuthGuard>
      <div className="flex min-h-screen w-full bg-background">
        <RestauracaoSidebar />
        <main className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </AuthGuard>
  );
}
