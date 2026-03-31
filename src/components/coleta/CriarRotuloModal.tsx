import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Printer, Calendar as CalendarIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useCreateRotulo } from "@/hooks/useColetaData";

export interface RotuloFormData {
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
  dataColeta: Date | undefined;
}

interface CriarRotuloModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: RotuloFormData | null;
  title?: string;
  onSubmit?: (data: RotuloFormData) => void;
}

const emptyForm: RotuloFormData = {
  nomePopular: "",
  loteSementes: "",
  nomeCientifico: "",
  porcentagemGerminacao: "",
  pesoEmbalagem: "",
  validadeGerminacao: "",
  renasem: "",
  municipioColeta: "",
  cnpjProdutor: "",
  destino: "",
  nomeComprador: "",
  dataColeta: undefined,
};

export function CriarRotuloModal({ open, onOpenChange, initialData, title = "Gerar Rótulo", onSubmit }: CriarRotuloModalProps) {
  const [form, setForm] = useState<RotuloFormData>(emptyForm);
  const createRotulo = useCreateRotulo();

  useEffect(() => {
    if (open) {
      setForm(initialData || emptyForm);
    }
  }, [open, initialData]);

  const update = (field: keyof RotuloFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (!form.loteSementes) return;
    createRotulo.mutate(
      {
        lote_sementes: form.loteSementes,
        porcentagem_germinacao: form.porcentagemGerminacao ? Number(form.porcentagemGerminacao) : undefined,
        peso_embalagem_kg: form.pesoEmbalagem ? Number(form.pesoEmbalagem) : undefined,
        validade_germinacao: form.validadeGerminacao || undefined,
        renasem: form.renasem || undefined,
        municipio_coleta: form.municipioColeta || undefined,
        cnpj_produtor: form.cnpjProdutor || undefined,
        destino: form.destino || undefined,
        nome_comprador: form.nomeComprador || undefined,
      },
      {
        onSuccess: () => {
          onSubmit?.(form);
          onOpenChange(false);
          setForm(emptyForm);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto p-0 dark:bg-[#1E2621] dark:border-white/10">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle className="text-lg text-foreground">{title}</DialogTitle>
        </DialogHeader>

        <div className="px-6 py-5 space-y-5">
          {/* Row 1 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">
                Nome popular <span className="text-[#E7000B]">*</span>
              </Label>
              <Input placeholder="Ex: Andiroba" value={form.nomePopular} onChange={(e) => update("nomePopular", e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-sm font-medium">Lote de sementes</Label>
              <Input placeholder="Ex: AND-001" value={form.loteSementes} onChange={(e) => update("loteSementes", e.target.value)} className="mt-1" />
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">
                Nome científico <span className="text-[#E7000B]">*</span>
              </Label>
              <Input placeholder="Ex: Carapa guianensis" value={form.nomeCientifico} onChange={(e) => update("nomeCientifico", e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-sm font-medium">Porcentagem de germinação</Label>
              <div className="relative mt-1">
                <Input placeholder="Ex: 85" value={form.porcentagemGerminacao} onChange={(e) => update("porcentagemGerminacao", e.target.value)} className="pr-8" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">%</span>
              </div>
            </div>
          </div>

          {/* Row 3 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">
                Peso na embalagem <span className="text-[#E7000B]">*</span>
              </Label>
              <div className="relative mt-1">
                <Input placeholder="Ex: 12.5" value={form.pesoEmbalagem} onChange={(e) => update("pesoEmbalagem", e.target.value)} className="pr-8" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">kg</span>
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">Validade | Teste de germinação</Label>
              <Input placeholder="Ex: 12 meses ou 31/12/2025" value={form.validadeGerminacao} onChange={(e) => update("validadeGerminacao", e.target.value)} className="mt-1" />
            </div>
          </div>

          {/* Row 4 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">RENASEM do produtor</Label>
              <Input placeholder="Ex: RJ-12345/2024" value={form.renasem} onChange={(e) => update("renasem", e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-sm font-medium">Município de coleta</Label>
              <Input placeholder="Ex: Rio de Janeiro - RJ" value={form.municipioColeta} onChange={(e) => update("municipioColeta", e.target.value)} className="mt-1" />
            </div>
          </div>

          {/* Row 5 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">CNPJ do produtor</Label>
              <Input placeholder="Ex: 12.345.678/0001-90" value={form.cnpjProdutor} onChange={(e) => update("cnpjProdutor", e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-sm font-medium">Destino</Label>
              <Input placeholder="Ex: Viveiro Municipal" value={form.destino} onChange={(e) => update("destino", e.target.value)} className="mt-1" />
            </div>
          </div>

          {/* Row 6 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">Nome do comprador</Label>
              <Input placeholder="Ex: João Silva" value={form.nomeComprador} onChange={(e) => update("nomeComprador", e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label className="text-sm font-medium">Data da Coleta</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full mt-1 justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {form.dataColeta ? format(form.dataColeta, "dd/MM/yyyy", { locale: ptBR }) : "Selecione a data"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={form.dataColeta} onSelect={(d) => setForm((p) => ({ ...p, dataColeta: d }))} locale={ptBR} />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-border dark:border-white/10">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button
            className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
            onClick={handleSubmit}
            disabled={createRotulo.isPending}
          >
            <Printer className="w-4 h-4 mr-1" />
            {createRotulo.isPending ? "Salvando..." : "Gerar e Imprimir"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
