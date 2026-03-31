import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle";

interface MobileHeaderProps {
  title: string;
  backTo?: string;
  rightSlot?: React.ReactNode;
  showThemeToggle?: boolean;
}

export function MobileHeader({ title, backTo, rightSlot, showThemeToggle = true }: MobileHeaderProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (backTo) {
      navigate(backTo);
    } else {
      navigate(-1);
    }
  };

  return (
    <header
      className="sticky top-0 z-50 bg-[#0F3D26] text-white flex items-center justify-between px-4 h-14 shrink-0"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <button
        onClick={handleBack}
        className="p-2 -ml-2 rounded-full hover:bg-white/10 transition-colors"
        aria-label="Voltar"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <h1 className="text-lg font-semibold absolute left-1/2 -translate-x-1/2">
        {title}
      </h1>

      <div className="flex items-center gap-1">
        {showThemeToggle && <ThemeToggle />}
        {rightSlot}
      </div>
    </header>
  );
}
