import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import { TreeDeciduous, MapPin, Calendar, Hash } from "lucide-react";
import type { MatrizData } from "@/components/coleta/DetalhesMatrizModal";

interface MatrizDetalhesDrawerProps {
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

export function MatrizDetalhesDrawer({ open, onOpenChange, matriz }: MatrizDetalhesDrawerProps) {
  if (!matriz) return null;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[85vh] dark:bg-[#1E2621] dark:border-white/10">
        <DrawerHeader className="text-left border-b border-border dark:border-white/10 pb-3">
          <div className="flex items-center justify-between">
            <DrawerTitle className="text-lg font-semibold text-foreground">
              Detalhes da Matriz
            </DrawerTitle>
            <Badge className={`${fenologiaBadge(matriz.etapaFenologia)} hover:opacity-90`}>
              {matriz.etapaFenologia}
            </Badge>
          </div>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
          {/* Identificação */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Identificação</h3>

            <div className="flex items-start gap-3">
              <Hash className="w-5 h-5 text-[#016630] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Nº de Identificação</p>
                <p className="text-sm font-medium text-foreground font-mono">{matriz.numIdentificacao}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <TreeDeciduous className="w-5 h-5 text-[#016630] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Nome Popular</p>
                <p className="text-sm font-medium text-foreground">{matriz.nomePopular}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pl-8">
              <div>
                <p className="text-xs text-muted-foreground">Gênero</p>
                <p className="text-sm font-medium text-foreground">{matriz.genero}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Espécie</p>
                <p className="text-sm font-medium text-foreground italic">{matriz.especie}</p>
              </div>
            </div>
          </div>

          <hr className="border-border dark:border-white/10" />

          {/* Localização */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Localização</h3>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#016630] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Local</p>
                <p className="text-sm font-medium text-foreground">{matriz.local}</p>
              </div>
            </div>
          </div>

          <hr className="border-border dark:border-white/10" />

          {/* Data e Fenologia */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Registro</h3>
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-[#016630] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Data de Registro</p>
                <p className="text-sm font-medium text-foreground">{matriz.dataRegistro}</p>
              </div>
            </div>

            <div className="pl-8">
              <p className="text-xs text-muted-foreground">Etapa da Fenologia</p>
              <Badge className={`${fenologiaBadge(matriz.etapaFenologia)} mt-1`}>
                {matriz.etapaFenologia}
              </Badge>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
