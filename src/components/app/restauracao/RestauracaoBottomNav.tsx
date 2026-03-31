import { useLocation, useNavigate } from "react-router-dom";
import { Home, MapPin, DollarSign, User } from "lucide-react";

const tabs = [
  { label: "Início", icon: Home, path: "/app/restauracao/inicio" },
  { label: "Propriedades", icon: MapPin, path: "/app/restauracao/propriedades" },
  { label: "Despesas", icon: DollarSign, path: "/app/restauracao/despesas" },
  { label: "Perfil", icon: User, path: "/app/restauracao/perfil" },
];

export function RestauracaoBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-background dark:bg-[#1E2621] border-t border-border dark:border-white/10"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.path);

          return (
            <button
              key={tab.label}
              onClick={() => navigate(tab.path)}
              className={`flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors ${
                active
                  ? "text-[#0F3D26] dark:text-[#4ADE80]"
                  : "text-muted-foreground"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
