import { WifiOff, Wifi } from "lucide-react";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";

export function OfflineIndicator() {
  const online = useNetworkStatus();

  if (online) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] bg-amber-500 text-white text-center text-xs font-medium py-1 flex items-center justify-center gap-1.5"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <WifiOff className="w-3.5 h-3.5" />
      Modo offline — os dados serão sincronizados quando a conexão voltar
    </div>
  );
}
