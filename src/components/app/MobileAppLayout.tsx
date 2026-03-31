import { Outlet } from "react-router-dom";
import { BottomTabBar } from "./BottomTabBar";
import { AuthGuard } from "@/components/AuthGuard";
import { OfflineIndicator } from "./OfflineIndicator";
import { useOfflineSync } from "@/hooks/useOfflineSync";

export function MobileAppLayout() {
  useOfflineSync();

  return (
    <AuthGuard>
      <div className="flex flex-col min-h-screen bg-background dark:bg-[#121212]">
        <OfflineIndicator />
        <Outlet />
        <BottomTabBar />
      </div>
    </AuthGuard>
  );
}
