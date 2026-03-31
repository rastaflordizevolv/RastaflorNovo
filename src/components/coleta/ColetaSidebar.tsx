import { useState } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard, MapPin, Leaf, TreeDeciduous, ClipboardList,
  Search, Tag, BarChart3, Users, Menu, LogOut,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import logoDark from "@/assets/logo-dark.png";
import logoLight from "@/assets/logo-light.png";

const navItems = [
  { title: "Dashboard", url: "/coleta", icon: LayoutDashboard },
  { title: "Áreas de Coleta", url: "/coleta/propriedades", icon: MapPin },
  { title: "Espécies", url: "/coleta/especies", icon: Leaf },
  { title: "Árvores Matrizes", url: "/coleta/arvores-matrizes", icon: TreeDeciduous },
  { title: "Coletas", url: "/coleta/coletas", icon: ClipboardList },
  { title: "Monitoramentos", url: "/coleta/monitoramentos", icon: Search },
  { title: "Rótulos", url: "/coleta/rotulos", icon: Tag },
  { title: "Relatórios", url: "/coleta/relatorios", icon: BarChart3 },
  { title: "Equipe", url: "/coleta/equipe", icon: Users },
];

function SidebarContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, profile } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <div className="flex flex-col h-full w-full bg-white text-[#0F3D26] dark:bg-[#0F3D26] dark:text-white">
      {/* Logo */}
      <div className="flex items-center px-6 py-5 border-b border-[#0F3D26]/10 dark:border-white/10">
        <img src={logoDark} alt="RastaFlor" className="h-8 object-contain dark:hidden" />
        <img src={logoLight} alt="RastaFlor" className="h-8 object-contain hidden dark:block" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            item.url === "/coleta"
              ? location.pathname === "/coleta"
              : location.pathname.startsWith(item.url);

          return (
            <Link
              key={item.title}
              to={item.url}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-[1.02]",
                isActive
                  ? "bg-[#0F3D26] text-white"
                  : "text-[#0F3D26]/70 hover:bg-[#0F3D26]/10 hover:text-[#0F3D26] dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white"
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span>{item.title}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="px-3 pb-6 border-t border-[#0F3D26]/10 dark:border-white/10 pt-4 space-y-1">
        <div className="flex items-center gap-3 px-4 py-2">
          <div className="w-8 h-8 rounded-full bg-[#193CB8] flex items-center justify-center text-white text-xs font-bold">
            {(profile?.nome || "U").split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{profile?.nome || "Usuário"}</p>
            <p className="text-xs text-[#0F3D26]/60 dark:text-white/60 truncate">{profile?.role || "—"}</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-500/10 hover:text-red-600 dark:text-red-400 dark:hover:bg-red-500/10 dark:hover:text-red-300 transition-all duration-200 w-full hover:scale-[1.02]"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );
}

export function ColetaSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <aside className="hidden lg:flex flex-col w-64 shrink-0 h-screen sticky top-0 border-r border-[#0F3D26]/10 dark:border-white/10 bg-white dark:bg-[#0F3D26]">
        <SidebarContent />
      </aside>

      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button size="icon" variant="outline" className="bg-[#0F3D26] text-white border-none hover:bg-[#0F3D26]/90">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 border-none">
            <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
            <SidebarContent />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}
