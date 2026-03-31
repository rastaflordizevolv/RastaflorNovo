import { ThemeToggle } from "@/components/ThemeToggle";
import { Bell, User, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ColetaTopbarProps {
  onDicasClick?: () => void;
}

export function ColetaTopbar({ onDicasClick }: ColetaTopbarProps) {
  return (
    <header className="h-16 border-b border-border dark:border-white/10 bg-white dark:bg-[#0F3D26] flex items-center justify-between px-6 lg:px-8">
      <div className="pl-12 lg:pl-0" />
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
        <button className="relative p-2 rounded-lg hover:bg-[#0F3D26]/10 dark:hover:bg-white/10 transition-colors">
          <Bell className="w-5 h-5 text-[#0F3D26] dark:text-white" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E7000B]" />
        </button>
        <ThemeToggle />
        <button className="p-2 rounded-lg hover:bg-[#0F3D26]/10 dark:hover:bg-white/10 transition-colors">
          <User className="w-5 h-5 text-[#0F3D26] dark:text-white" />
        </button>
      </div>
    </header>
  );
}
