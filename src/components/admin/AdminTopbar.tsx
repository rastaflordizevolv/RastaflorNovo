import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface AdminTopbarProps {
  breadcrumb: string;
  onInviteClick?: () => void;
}

export function AdminTopbar({ breadcrumb, onInviteClick }: AdminTopbarProps) {
  return (
    <header className="h-16 border-b border-border dark:border-white/10 bg-white dark:bg-[#0F3D26] flex items-center justify-between px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm pl-12 lg:pl-0">
        <span className="text-muted-foreground dark:text-white/60">{breadcrumb}</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <Button
          size="sm"
          className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white dark:bg-white/15 dark:hover:bg-white/25 dark:text-white transition-all duration-300 hover:scale-[1.02]"
          onClick={onInviteClick}
        >
          <Plus className="w-4 h-4 mr-1" />
          <span className="hidden sm:inline">Convidar Empresa</span>
        </Button>
        <ThemeToggle />
      </div>
    </header>
  );
}
