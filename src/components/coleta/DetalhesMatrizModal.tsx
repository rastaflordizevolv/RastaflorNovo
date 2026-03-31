import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";

export interface MatrizData {
  id: number;
  dataRegistro: string;
  nomePopular: string;
  genero: string;
  especie: string;
  local: string;
  etapaFenologia: string;
  numIdentificacao: string;
}

interface DetalhesMatrizModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  matriz: MatrizData | null;
}

const fenologiaBadge = (etapa: string) => {
  const map: Record<string, string> = {
    Florescendo: "bg-[#DBFCE7] text-[#016630]",
    Frutificando: "bg-[#FEF9C2] text-[#92400E]",
    Coletada: "bg-[#DBEAFE] text-[#193CB8]",
    Vegetativo: "bg-[#F3E8FF] text-[#6E11B0]",
  };
  return map[etapa] || "bg-[#F3F4F6] text-[#777777]";
};

export function DetalhesMatrizModal({ open, onOpenChange, matriz }: DetalhesMatrizModalProps) {
  if (!matriz) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden dark:bg-[#1E2621] dark:border-white/10 max-h-[90vh] [&>button]:text-white [&>button:hover]:text-white/80">
        <DialogHeader className="bg-[#0F3D26] text-white px-6 py-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-white text-lg">Detalhes da Matriz</DialogTitle>
            <Badge className={`${fenologiaBadge(matriz.etapaFenologia)} hover:opacity-90`}>
              {matriz.etapaFenologia}
            </Badge>
          </div>
        </DialogHeader>

        <div className="px-6 py-5 space-y-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Identificação */}
          <div>
            <h3 className="text-base font-semibold text-foreground mb-3">Identificação</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Nº de Identificação</p>
                <p className="text-sm font-medium text-foreground">{matriz.numIdentificacao}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Data de Registro</p>
                <p className="text-sm font-medium text-foreground">{matriz.dataRegistro}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Nome Popular</p>
                <p className="text-sm font-medium text-foreground">{matriz.nomePopular}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Gênero</p>
                <p className="text-sm font-medium text-foreground">{matriz.genero}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-muted-foreground">Espécie</p>
                <p className="text-sm font-medium text-foreground italic">{matriz.especie}</p>
              </div>
            </div>
          </div>

          {/* Localização */}
          <div>
            <h3 className="text-base font-semibold text-foreground mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#016630]" />
              Localização
            </h3>
            <div>
              <p className="text-xs text-muted-foreground">Local</p>
              <p className="text-sm font-medium text-foreground">{matriz.local}</p>
            </div>
          </div>

          {/* Fenologia */}
          <div>
            <h3 className="text-base font-semibold text-foreground mb-3">Fenologia</h3>
            <div>
              <p className="text-xs text-muted-foreground">Etapa da Fenologia</p>
              <Badge className={`${fenologiaBadge(matriz.etapaFenologia)} mt-1`}>
                {matriz.etapaFenologia}
              </Badge>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
