import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface RotuloData {
  id: number;
  nomePopular: string;
  loteSementes: string;
  nomeCientifico: string;
  porcentagemGerminacao: string;
  pesoEmbalagem: string;
  validadeGerminacao: string;
  renasem: string;
  municipioColeta: string;
  cnpjProdutor: string;
  destino: string;
  nomeComprador: string;
  dataColeta: string;
}

interface VisualizarRotuloModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rotulo: RotuloData | null;
}

const fields: { label: string; key: keyof RotuloData }[] = [
  { label: "Nome popular", key: "nomePopular" },
  { label: "Lote de sementes", key: "loteSementes" },
  { label: "Nome científico", key: "nomeCientifico" },
  { label: "Porcentagem de germinação", key: "porcentagemGerminacao" },
  { label: "Peso na embalagem", key: "pesoEmbalagem" },
  { label: "Validade | Teste de germinação", key: "validadeGerminacao" },
  { label: "RENASEM do produtor", key: "renasem" },
  { label: "Município de coleta", key: "municipioColeta" },
  { label: "CNPJ do produtor", key: "cnpjProdutor" },
  { label: "Destino", key: "destino" },
  { label: "Nome do comprador", key: "nomeComprador" },
  { label: "Data da Coleta", key: "dataColeta" },
];

export function VisualizarRotuloModal({ open, onOpenChange, rotulo }: VisualizarRotuloModalProps) {
  if (!rotulo) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden dark:bg-[#1E2621] dark:border-white/10 [&>button]:text-white [&>button:hover]:text-white/80">
        <DialogHeader className="bg-[#0F3D26] px-6 py-4">
          <DialogTitle className="text-lg text-white">Visualizar Rótulo</DialogTitle>
        </DialogHeader>

        <div className="px-6 py-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
            {fields.map(({ label, key }) => (
              <div key={key} className="border-b border-border dark:border-white/10 pb-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-medium text-foreground mt-0.5">
                  {rotulo[key] || "-"}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end px-6 py-4 border-t border-border dark:border-white/10">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Fechar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
