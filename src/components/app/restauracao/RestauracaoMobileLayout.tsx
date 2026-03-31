import { Outlet } from "react-router-dom";
import { RestauracaoBottomNav } from "./RestauracaoBottomNav";
import { AuthGuard } from "@/components/AuthGuard";
import { OfflineIndicator } from "@/components/app/OfflineIndicator";
import { useOfflineSync } from "@/hooks/useOfflineSync";

export function RestauracaoMobileLayout() {
  useOfflineSync();

  return (
    <AuthGuard>
      <div className="flex flex-col min-h-screen bg-background dark:bg-[#121212]">
        <OfflineIndicator />
        <Outlet />
        <RestauracaoBottomNav />
      </div>
    </AuthGuard>
  );
}
