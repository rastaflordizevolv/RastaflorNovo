import {
  Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription,
} from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Sprout, Calendar, MapPin, User } from "lucide-react";
import type { ColetaData } from "@/components/coleta/DetalhesColetaModal";

interface ColetaDetalhesDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coleta: ColetaData | null;
}

const statusStyles: Record<string, string> = {
  Pendente: "bg-[#FEF9C2] text-[#1A1A1A] hover:bg-[#FEF9C2]",
  Concluída: "bg-[#DBFCE7] text-[#016630] hover:bg-[#DBFCE7]",
  "Em Análise": "bg-[#DBEAFE] text-[#193CB8] hover:bg-[#DBEAFE]",
};

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="text-sm font-medium text-foreground mt-0.5">{value}</div>
    </div>
  );
}

export function ColetaDetalhesDrawer({ open, onOpenChange, coleta }: ColetaDetalhesDrawerProps) {
  if (!coleta) return null;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[85vh] dark:bg-[#1E2621] dark:border-white/10">
        <DrawerHeader className="text-left">
          <DrawerTitle>Detalhes da Coleta</DrawerTitle>
          <DrawerDescription>{coleta.nomePopular}</DrawerDescription>
        </DrawerHeader>

        <div className="px-4 pb-6 space-y-5 overflow-y-auto">
          {/* Espécie */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sprout className="w-4 h-4 text-[#016630]" />
              <h3 className="text-sm font-semibold text-foreground">Informações da Espécie</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InfoRow label="Nome Popular" value={coleta.nomePopular} />
              <InfoRow label="Nome Científico" value={<span className="italic">{coleta.nomeCientifico}</span>} />
            </div>
          </div>

          <Separator />

          {/* Dados da Coleta */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-[#016630]" />
              <h3 className="text-sm font-semibold text-foreground">Dados da Coleta</h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InfoRow label="Data" value={coleta.dataColeta} />
              <InfoRow label="Peso" value={coleta.peso} />
              <InfoRow label="Tipo" value={coleta.tipoColeta} />
              <InfoRow
                label="Status"
                value={<Badge className={statusStyles[coleta.status] || ""}>{coleta.status}</Badge>}
              />
            </div>
          </div>

          <Separator />

          {/* Origem */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-[#016630]" />
              <h3 className="text-sm font-semibold text-foreground">Origem</h3>
            </div>
            <InfoRow label="Local" value={coleta.origem} />
          </div>

          <Separator />

          {/* Coletor */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-[#016630]" />
              <h3 className="text-sm font-semibold text-foreground">Responsável</h3>
            </div>
            <InfoRow label="Coletor" value={coleta.coletor} />
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
