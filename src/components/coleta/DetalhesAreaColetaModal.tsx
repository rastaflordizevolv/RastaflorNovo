import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { X, MapPin, Maximize, TreeDeciduous, BarChart3, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

interface DetalhesAreaColetaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  area?: {
    id: string;
    nome: string;
    tamanho: string;
    matrizes: number;
    ultima_coleta: string;
    status: string;
  };
}

export function DetalhesAreaColetaModal({ open, onOpenChange, area }: DetalhesAreaColetaModalProps) {
  if (!area) return null;

  const isActive = area.status === "Ativa";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto bg-card p-0 gap-0 [&>button:last-child]:hidden">
        <div className="bg-[#0F3D26] px-6 py-4 flex items-center justify-between rounded-t-lg">
          <div>
            <DialogTitle className="text-lg font-semibold text-white">Detalhes da Área</DialogTitle>
            <DialogDescription className="text-white/70 text-sm">{area.id}</DialogDescription>
          </div>
          <button onClick={() => onOpenChange(false)} className="text-white/70 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {/* Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Status</span>
            <span className={cn(
              "px-2.5 py-1 rounded-full text-xs font-medium",
              isActive ? "bg-[#DBFCE7] text-[#016630]" : "bg-[#FEF9C2] text-[#92400E]"
            )}>
              {area.status}
            </span>
          </div>

          <hr className="border-border" />

          {/* Info rows */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#016630] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Nome da Área</p>
                <p className="text-sm font-medium text-card-foreground">{area.nome}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Maximize className="w-5 h-5 text-[#016630] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Tamanho</p>
                <p className="text-sm font-medium text-card-foreground">{area.tamanho}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <TreeDeciduous className="w-5 h-5 text-[#016630] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Nº de Matrizes</p>
                <p className="text-sm font-medium text-card-foreground">{area.matrizes}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-[#016630] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Última Coleta</p>
                <p className="text-sm font-medium text-card-foreground">{area.ultima_coleta}</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
