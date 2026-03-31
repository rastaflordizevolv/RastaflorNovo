import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Badge } from "@/components/ui/badge";
import type { EspecieData } from "@/components/coleta/EditEspecieModal";

interface EspecieDetalhesDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  especie: EspecieData | null;
}

const biomaLabels: Record<string, string> = {
  mata_atlantica: "Mata Atlântica",
  cerrado: "Cerrado",
  amazonia: "Amazônia",
  caatinga: "Caatinga",
  pampa: "Pampa",
  pantanal: "Pantanal",
};

const categoriaLabels: Record<string, string> = {
  pioneira: "Pioneira",
  secundaria_inicial: "Secundária Inicial",
  secundaria_tardia: "Secundária Tardia",
  climax: "Clímax",
};

const conservacaoLabels: Record<string, string> = {
  lc: "Menos Preocupante (LC)",
  nt: "Quase Ameaçada (NT)",
  vu: "Vulnerável (VU)",
  en: "Em Perigo (EN)",
  cr: "Criticamente Em Perigo (CR)",
};

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="py-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-foreground mt-0.5">{value || "—"}</p>
    </div>
  );
}

export function EspecieDetalhesDrawer({ open, onOpenChange, especie }: EspecieDetalhesDrawerProps) {
  if (!especie) return null;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[85vh] dark:bg-[#1E2621] dark:border-white/10">
        <DrawerHeader className="text-left border-b border-border dark:border-white/10 pb-3">
          <div className="flex items-center justify-between">
            <DrawerTitle className="text-lg font-semibold text-foreground">
              Detalhes da Espécie
            </DrawerTitle>
            <Badge
              className={
                especie.status === "Ativa"
                  ? "bg-[#DBFCE7] text-[#016630] hover:bg-[#DBFCE7]"
                  : "bg-[#FFE2E2] text-[#E7000B] hover:bg-[#FFE2E2]"
              }
            >
              {especie.status}
            </Badge>
          </div>
        </DrawerHeader>

        <div className="overflow-y-auto px-4 py-4 space-y-4">
          {/* Header */}
          <div>
            <h3 className="text-base font-bold text-foreground">{especie.nomePopular}</h3>
            <p className="text-sm text-muted-foreground italic">{especie.nomeCientifico}</p>
          </div>

          {/* Identificação */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-1">Identificação</h4>
            <div className="grid grid-cols-2 gap-x-4">
              <InfoRow label="Nome Popular" value={especie.nomePopular} />
              <InfoRow label="Nome Científico" value={especie.nomeCientifico} />
              <InfoRow label="Família Botânica" value={especie.familiaBotanica} />
              <InfoRow label="Gênero" value={especie.genero} />
            </div>
          </div>

          {/* Classificação Ecológica */}
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-1">Classificação Ecológica</h4>
            <div className="grid grid-cols-2 gap-x-4">
              <InfoRow label="Bioma de Origem" value={biomaLabels[especie.biomaOrigem]} />
              <InfoRow label="Categoria Sucessional" value={categoriaLabels[especie.categoriaSucessional]} />
              <InfoRow label="Status de Conservação" value={conservacaoLabels[especie.statusConservacao]} />
            </div>
          </div>

          {/* Observações */}
          {especie.observacoes && (
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-1">Observações</h4>
              <p className="text-sm text-muted-foreground">{especie.observacoes}</p>
            </div>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
