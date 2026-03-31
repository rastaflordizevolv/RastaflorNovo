import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Sprout, Calendar, MapPin, Globe } from "lucide-react";

export interface ColetaData {
  id: number;
  nomePopular: string;
  nomeCientifico: string;
  dataColeta: string;
  peso: string;
  tipoColeta: string;
  origem: string;
  coletor: string;
  status: "Pendente" | "Concluída" | "Em Análise";
}

interface DetalhesColetaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coleta: ColetaData | null;
}

const statusStyles: Record<string, string> = {
  Pendente: "bg-[#FEF9C2] text-[#1A1A1A] hover:bg-[#FEF9C2]",
  Concluída: "bg-[#DBFCE7] text-[#016630] hover:bg-[#DBFCE7]",
  "Em Análise": "bg-[#DBEAFE] text-[#193CB8] hover:bg-[#DBEAFE]",
};

export function DetalhesColetaModal({ open, onOpenChange, coleta }: DetalhesColetaModalProps) {
  if (!coleta) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden dark:bg-[#1E2621] dark:border-white/10 max-h-[90vh] [&>button]:text-white [&>button:hover]:text-white/80">
        <DialogHeader className="bg-[#0F3D26] text-white px-6 py-4">
          <DialogTitle className="text-white text-lg">Detalhes da Coleta</DialogTitle>
        </DialogHeader>

        <div className="px-6 py-5 space-y-5 overflow-y-auto max-h-[calc(90vh-100px)]">
          {/* Informações da Espécie */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sprout className="w-5 h-5 text-[#016630]" />
              <h3 className="text-base font-semibold text-foreground">Informações da Espécie</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Nome Popular</p>
                <p className="text-sm font-medium text-foreground">{coleta.nomePopular}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Nome Científico</p>
                <p className="text-sm font-medium text-foreground">{coleta.nomeCientifico}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Dados da Coleta */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-5 h-5 text-[#016630]" />
              <h3 className="text-base font-semibold text-foreground">Dados da Coleta</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Data da Coleta</p>
                <p className="text-sm font-medium text-foreground">{coleta.dataColeta}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Peso Coletado</p>
                <p className="text-sm font-medium text-foreground">{coleta.peso}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Tipo de Coleta</p>
                <p className="text-sm font-medium text-foreground">{coleta.tipoColeta}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <Badge className={statusStyles[coleta.status] || ""}>
                  {coleta.status}
                </Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* Origem */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-5 h-5 text-[#016630]" />
              <h3 className="text-base font-semibold text-foreground">Origem</h3>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Local de Origem</p>
              <p className="text-sm font-medium text-foreground">{coleta.origem}</p>
            </div>
          </div>

          <Separator />

          {/* Responsável */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-5 h-5 text-[#016630]" />
              <h3 className="text-base font-semibold text-foreground">Responsável</h3>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Coletor</p>
              <p className="text-sm font-medium text-foreground">{coleta.coletor}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
