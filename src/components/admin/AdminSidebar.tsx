import { useState } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { LayoutDashboard, Building2, Users, Bug, ArrowLeft, LogOut, Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import logoDark from "@/assets/logo-dark.png";
import logoLight from "@/assets/logo-light.png";

const navItems = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
  { title: "Empresas", url: "/admin/empresas", icon: Building2 },
  { title: "Usuários", url: "/admin/usuarios", icon: Users },
  { title: "Bugs Reportados", url: "/admin/bugs", icon: Bug },
];

function SidebarContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    // FIX: Adicionado w-full para preencher os 256px
    <div className="flex flex-col h-full w-full bg-white text-[#0F3D26] dark:bg-[#0F3D26] dark:text-white">
      {/* Logo */}
      <div className="flex items-center px-6 py-5 border-b border-[#0F3D26]/10 dark:border-white/10">
        <img src={logoDark} alt="RastaFlor" className="h-8 object-contain dark:hidden" />
        <img src={logoLight} alt="RastaFlor" className="h-8 object-contain hidden dark:block" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.url === "/admin" ? location.pathname === "/admin" : location.pathname.startsWith(item.url);

          return (
            <Link
              key={item.title}
              to={item.url}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-[1.02]",
                isActive
                  ? "bg-[#0F3D26] text-white"
                  : "text-[#0F3D26]/70 hover:bg-[#0F3D26]/10 hover:text-[#0F3D26] dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white",
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span>{item.title}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-6 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-[#0F3D26]/70 hover:bg-[#0F3D26]/10 hover:text-[#0F3D26] dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white transition-all duration-200 hover:scale-[1.02]"
        >
          <ArrowLeft className="w-5 h-5 shrink-0" />
          <span>Voltar aos Módulos</span>
        </Link>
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

export function AdminSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      {/* FIX: Adicionado flex-col e cores de background direto no aside para bloquear vazamentos */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 h-screen sticky top-0 border-r border-[#0F3D26]/10 dark:border-white/10 bg-white dark:bg-[#0F3D26]">
        <SidebarContent />
      </aside>

      {/* Mobile hamburger */}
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
