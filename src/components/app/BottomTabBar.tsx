import { useLocation, useNavigate } from "react-router-dom";
import { Home, FlaskConical, FolderTree, User } from "lucide-react";
import { useState } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Sprout, TreeDeciduous } from "lucide-react";

const tabs = [
  { label: "Início", icon: Home, path: "/app/inicio" },
  { label: "Coletas", icon: FlaskConical, path: "/app/coleta/coletas" },
  { label: "Cadastros", icon: FolderTree, path: null }, // opens drawer
  { label: "Perfil", icon: User, path: "/app/perfil" },
];

const cadastroOptions = [
  { label: "Espécies", icon: Sprout, path: "/app/coleta/especies" },
  { label: "Árvores Matrizes", icon: TreeDeciduous, path: "/app/coleta/matrizes" },
];

export function BottomTabBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [cadastrosOpen, setCadastrosOpen] = useState(false);

  const isActive = (path: string | null) => {
    if (!path) return false;
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  const isCadastrosActive =
    location.pathname.startsWith("/app/coleta/especies") ||
    location.pathname.startsWith("/app/coleta/matrizes");

  return (
    <>
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 bg-background dark:bg-[#1E2621] border-t border-border dark:border-white/10"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="flex items-center justify-around h-16">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = tab.path ? isActive(tab.path) : isCadastrosActive;

            return (
              <button
                key={tab.label}
                onClick={() => {
                  if (tab.path) {
                    navigate(tab.path);
                  } else {
                    setCadastrosOpen(true);
                  }
                }}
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

      {/* Cadastros Drawer */}
      <Drawer open={cadastrosOpen} onOpenChange={setCadastrosOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Cadastros</DrawerTitle>
          </DrawerHeader>
          <div className="px-4 pb-6 space-y-2">
            {cadastroOptions.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.label}
                  onClick={() => {
                    setCadastrosOpen(false);
                    navigate(opt.path);
                  }}
                  className="w-full flex items-center gap-4 p-4 rounded-xl bg-card dark:bg-[#1E2621] border border-border dark:border-white/10 hover:shadow-md active:scale-[0.98] transition-all"
                >
                  <div className="w-10 h-10 rounded-full bg-[#0F3D26]/10 dark:bg-[#0F3D26]/30 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#0F3D26] dark:text-[#4ADE80]" />
                  </div>
                  <span className="text-sm font-medium text-foreground">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
