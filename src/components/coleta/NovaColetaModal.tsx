import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCreateColeta, useEspecies, useMatrizes, usePropriedades } from "@/hooks/useColetaData";

export interface ColetaFormData {
  especie: string;
  dataColeta: string;
  peso: string;
  tipoColeta: string;
  origemTipo: "matriz" | "propriedade";
  origemValor: string;
  coletor: string;
}

interface NovaColetaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: ColetaFormData | null;
  title?: string;
}

const defaultForm: ColetaFormData = {
  especie: "",
  dataColeta: "",
  peso: "",
  tipoColeta: "",
  origemTipo: "matriz",
  origemValor: "",
  coletor: "",
};

export function NovaColetaModal({
  open,
  onOpenChange,
  initialData,
  title = "Registrar Nova Coleta",
}: NovaColetaModalProps) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<ColetaFormData>(initialData || defaultForm);

  const createColeta = useCreateColeta();
  const { data: especies = [] } = useEspecies();
  const { data: matrizes = [] } = useMatrizes();
  const { data: propriedades = [] } = usePropriedades();

  const handleOpen = (isOpen: boolean) => {
    if (!isOpen) {
      setStep(1);
      if (!initialData) setForm(defaultForm);
    }
    onOpenChange(isOpen);
  };

  const handleSave = () => {
    if (!form.dataColeta || !form.peso) return;
    const pesoNum = parseFloat(form.peso.replace(",", "."));
    if (isNaN(pesoNum)) return;

    createColeta.mutate(
      {
        data_coleta: form.dataColeta,
        peso_kg: pesoNum,
        especie_id: form.especie || undefined,
        tipo_coleta: form.tipoColeta || undefined,
        matriz_id: form.origemTipo === "matriz" && form.origemValor ? form.origemValor : undefined,
        propriedade_id: form.origemTipo === "propriedade" && form.origemValor ? form.origemValor : undefined,
      },
      {
        onSuccess: () => {
          handleOpen(false);
          setForm(defaultForm);
        },
      }
    );
  };

  // Progress bar: 3 segments visually, but only 2 steps
  const progressSegments = [
    step >= 1,
    step >= 2,
    false, // always grey — design shows 3 segments
  ];

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden flex flex-col dark:bg-[#1E2621] dark:border-white/10 max-h-[90vh] [&>button]:text-white [&>button:hover]:text-white/80">
        <DialogHeader className="bg-[#0F3D26] text-white px-6 py-4 shrink-0">
          <DialogTitle className="text-white text-lg">{title}</DialogTitle>
          <p className="text-white/70 text-sm">
            Etapa {step} de 3: {step === 1 ? "Dados da Coleta" : "Origem"}
          </p>
        </DialogHeader>

        {/* Progress bar */}
        <div className="flex gap-2 px-6 pt-4 shrink-0">
          {progressSegments.map((active, i) => (
            <div
              key={i}
              className={`h-2 flex-1 rounded-full transition-colors ${active ? "bg-[#0F3D26]" : "bg-muted"}`}
            />
          ))}
        </div>

        {/* Conteúdo Rolável */}
        <div className="flex-1 px-6 py-5 space-y-6 overflow-y-auto">
          {step === 1 && (
            <>
              <p className="text-sm text-muted-foreground">Informações básicas sobre a coleta</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">
                    Espécie <span className="text-[#E7000B]">*</span>
                  </Label>
                  <Select value={form.especie} onValueChange={(v) => setForm({ ...form, especie: v })}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione uma espécie..." />
                    </SelectTrigger>
                    <SelectContent>
                      {especies.map((e: any) => (
                        <SelectItem key={e.id} value={e.id}>
                          {e.nome_popular} ({e.nome_cientifico})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-medium">
                    Data da Coleta <span className="text-[#E7000B]">*</span>
                  </Label>
                  <Input
                    type="date"
                    value={form.dataColeta}
                    onChange={(e) => setForm({ ...form, dataColeta: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">
                    Peso de Sementes (kg) <span className="text-[#E7000B]">*</span>
                  </Label>
                  <Input
                    placeholder="Ex: 1,7"
                    value={form.peso}
                    onChange={(e) => setForm({ ...form, peso: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium">
                    Tipo de Coleta <span className="text-[#E7000B]">*</span>
                  </Label>
                  <Select value={form.tipoColeta} onValueChange={(v) => setForm({ ...form, tipoColeta: v })}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Coleta Manual">Coleta Manual</SelectItem>
                      <SelectItem value="Coleta com Rede">Coleta com Rede</SelectItem>
                      <SelectItem value="Coleta Mecanizada">Coleta Mecanizada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-sm text-muted-foreground">Selecione a origem da coleta</p>

              {/* Toggle cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, origemTipo: "matriz", origemValor: "" })}
                  className={`p-4 rounded-lg border text-left transition-all duration-200 ${
                    form.origemTipo === "matriz"
                      ? "border-[#0F3D26] bg-[#0F3D26]/5 dark:bg-[#0F3D26]/20"
                      : "border-border dark:border-white/10 hover:border-muted-foreground"
                  }`}
                >
                  <p className="font-semibold text-foreground">Árvore Matriz</p>
                  <p className="text-sm text-muted-foreground">Selecionar uma matriz cadastrada</p>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, origemTipo: "propriedade", origemValor: "" })}
                  className={`p-4 rounded-lg border text-left transition-all duration-200 ${
                    form.origemTipo === "propriedade"
                      ? "border-[#0F3D26] bg-[#0F3D26]/5 dark:bg-[#0F3D26]/20"
                      : "border-border dark:border-white/10 hover:border-muted-foreground"
                  }`}
                >
                  <p className="font-semibold text-foreground">Propriedade</p>
                  <p className="text-sm text-muted-foreground">Selecionar uma propriedade</p>
                </button>
              </div>

              {/* Select based on type */}
              <div>
                <Label className="text-sm font-medium">
                  {form.origemTipo === "matriz" ? "Árvore Matriz" : "Propriedade"}{" "}
                  <span className="text-[#E7000B]">*</span>
                </Label>
                <Select value={form.origemValor} onValueChange={(v) => setForm({ ...form, origemValor: v })}>
                  <SelectTrigger className="mt-1">
                    <SelectValue
                      placeholder={
                        form.origemTipo === "matriz" ? "Selecione uma matriz..." : "Selecione uma propriedade..."
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {form.origemTipo === "matriz"
                      ? matrizes.map((m: any) => (
                          <SelectItem key={m.id} value={m.id}>
                            {m.num_identificacao} {m.especies?.nome_popular ? `- ${m.especies.nome_popular}` : ""} {m.propriedades?.nome ? `(${m.propriedades.nome})` : ""}
                          </SelectItem>
                        ))
                      : propriedades.map((p: any) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.nome} - {p.municipio}/{p.estado}
                          </SelectItem>
                        ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap sm:flex-nowrap justify-between gap-3 px-6 py-4 border-t border-border dark:border-white/10 bg-muted/30 shrink-0">
          <Button
            variant="outline"
            onClick={() => handleOpen(false)}
            className="order-1 sm:order-none w-full sm:w-auto"
          >
            Cancelar
          </Button>
          <div className="flex gap-3 w-full sm:w-auto justify-between sm:justify-end order-2 sm:order-none">
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep(step - 1)} className="w-full sm:w-auto">
                <ChevronLeft className="w-4 h-4 mr-1" />
                Voltar
              </Button>
            )}
            {step < 2 ? (
              <Button
                className="w-full sm:w-auto bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
                onClick={() => setStep(step + 1)}
              >
                Próximo
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button
                className="w-full sm:w-auto bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
                onClick={handleSave}
                disabled={createColeta.isPending}
              >
                {createColeta.isPending ? "Salvando..." : "Salvar Coleta"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
