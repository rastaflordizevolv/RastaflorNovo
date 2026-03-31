import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Bell, User, Sparkles, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RestauracaoTopbarProps {
  onDicasClick?: () => void;
}

export function RestauracaoTopbar({ onDicasClick }: RestauracaoTopbarProps) {
  const { profile } = useAuth();
  const empresaId = useEmpresaId();

  const { data: empresa } = useQuery({
    queryKey: ["empresa_topbar", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("empresas")
        .select("razao_social, logo_url")
        .eq("id", empresaId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const userName = profile?.nome || "Usuário";
  const initials = userName.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();

  return (
    <header className="h-16 border-b border-border dark:border-white/10 bg-white dark:bg-[#0F3D26] flex items-center justify-between px-6 lg:px-8">
      {/* Left - empresa info */}
      <div className="pl-12 lg:pl-0 flex items-center gap-3">
        {empresa?.logo_url ? (
          <img src={empresa.logo_url} alt={empresa.razao_social} className="h-8 w-8 rounded-lg object-cover" />
        ) : (
          <div className="h-8 w-8 rounded-lg bg-[#0F3D26]/10 dark:bg-white/10 flex items-center justify-center">
            <Building2 className="w-4 h-4 text-[#0F3D26] dark:text-white" />
          </div>
        )}
        {empresa?.razao_social && (
          <span className="text-sm font-medium text-foreground dark:text-white hidden sm:block truncate max-w-[200px]">
            {empresa.razao_social}
          </span>
        )}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          className="border-[#0F3D26] text-[#0F3D26] hover:bg-[#0F3D26] hover:text-white dark:border-white/30 dark:text-white dark:hover:bg-white/15 transition-all duration-300 hover:scale-[1.02]"
          onClick={onDicasClick}
        >
          <Sparkles className="w-4 h-4 mr-1" />
          Dicas de uso
        </Button>

        {/* Notification bell */}
        <button className="relative p-2 rounded-lg hover:bg-[#0F3D26]/10 dark:hover:bg-white/10 transition-colors">
          <Bell className="w-5 h-5 text-[#0F3D26] dark:text-white" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E7000B]" />
        </button>

        <ThemeToggle />

        {/* User avatar */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#193CB8] flex items-center justify-center text-white text-xs font-bold">
            {initials}
          </div>
          <span className="text-sm font-medium text-foreground dark:text-white hidden md:block">{userName}</span>
        </div>
      </div>
    </header>
  );
}
