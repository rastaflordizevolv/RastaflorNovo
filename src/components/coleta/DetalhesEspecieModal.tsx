import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { EspecieData } from "./EditEspecieModal";

interface DetalhesEspecieModalProps {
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
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-foreground">{value || "—"}</p>
    </div>
  );
}

export function DetalhesEspecieModal({ open, onOpenChange, especie }: DetalhesEspecieModalProps) {
  if (!especie) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden dark:bg-[#1E2621] dark:border-white/10 max-h-[90vh] [&>button]:text-white [&>button:hover]:text-white/80">
        <DialogHeader className="bg-[#0F3D26] text-white px-6 py-4">
          <DialogTitle className="text-white text-lg">Detalhes da Espécie</DialogTitle>
        </DialogHeader>

        <div className="px-6 py-5 space-y-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {/* Header info */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-foreground">{especie.nomePopular}</h3>
              <p className="text-sm text-muted-foreground italic">{especie.nomeCientifico}</p>
            </div>
            <Badge className={especie.status === "Ativa" ? "bg-[#DBFCE7] text-[#016630] hover:bg-[#DBFCE7]" : "bg-[#FFE2E2] text-[#E7000B] hover:bg-[#FFE2E2]"}>
              {especie.status}
            </Badge>
          </div>

          {/* Identificação */}
          <div>
            <h4 className="text-base font-semibold text-foreground mb-3">Identificação</h4>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Nome Popular" value={especie.nomePopular} />
              <InfoRow label="Nome Científico" value={especie.nomeCientifico} />
              <InfoRow label="Família Botânica" value={especie.familiaBotanica} />
              <InfoRow label="Gênero" value={especie.genero} />
            </div>
          </div>

          {/* Classificação Ecológica */}
          <div>
            <h4 className="text-base font-semibold text-foreground mb-3">Classificação Ecológica</h4>
            <div className="grid grid-cols-2 gap-4">
              <InfoRow label="Bioma de Origem" value={biomaLabels[especie.biomaOrigem]} />
              <InfoRow label="Categoria Sucessional" value={categoriaLabels[especie.categoriaSucessional]} />
              <InfoRow label="Status de Conservação" value={conservacaoLabels[especie.statusConservacao]} />
            </div>
          </div>

          {/* Observações */}
          {especie.observacoes && (
            <div>
              <h4 className="text-base font-semibold text-foreground mb-3">Observações</h4>
              <p className="text-sm text-muted-foreground">{especie.observacoes}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
