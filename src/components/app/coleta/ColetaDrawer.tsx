import { useState, useEffect } from "react";
import {
  Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ColetaData } from "@/components/coleta/DetalhesColetaModal";

interface ColetaDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coleta?: ColetaData | null;
  onSave: (data: ColetaData) => void;
}

const especiesOptions = [
  "Ipê-amarelo (Handroanthus chrysotrichus)",
  "Pau-brasil (Paubrasilia echinata)",
  "Jatobá (Hymenaea courbaril)",
  "Cedro (Cedrela fissilis)",
  "Araucária (Araucaria angustifolia)",
];

const matrizesOptions = [
  "Fazenda Santa Rita - Matriz 001 (Ipê-amarelo)",
  "Fazenda Santa Rita - Matriz 002 (Cedro)",
  "Fazenda Boa Vista - Matriz 003 (Pau-brasil)",
  "Sítio Verde - Matriz 005 (Jatobá)",
  "Reserva Alto da Serra - Matriz 008 (Araucária)",
];

const propriedadesOptions = [
  "Fazenda Santa Rita",
  "Fazenda Boa Vista",
  "Sítio Verde",
  "Reserva Alto da Serra",
];

interface FormState {
  especie: string;
  dataColeta: string;
  peso: string;
  tipoColeta: string;
  coletor: string;
  origemTipo: "matriz" | "propriedade";
  origemValor: string;
}

const defaultForm: FormState = {
  especie: "",
  dataColeta: "",
  peso: "",
  tipoColeta: "",
  coletor: "",
  origemTipo: "matriz",
  origemValor: "",
};

export function ColetaDrawer({ open, onOpenChange, coleta, onSave }: ColetaDrawerProps) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>(defaultForm);
  const isEdit = !!coleta;

  useEffect(() => {
    if (open) {
      setStep(1);
      if (coleta) {
        setForm({
          especie: `${coleta.nomePopular} (${coleta.nomeCientifico})`,
          dataColeta: "",
          peso: coleta.peso.replace(" kg", ""),
          tipoColeta: coleta.tipoColeta,
          coletor: coleta.coletor,
          origemTipo: coleta.origem.includes("Matriz") ? "matriz" : "propriedade",
          origemValor: coleta.origem,
        });
      } else {
        setForm(defaultForm);
      }
    }
  }, [open, coleta]);

  const handleSave = () => {
    const parts = form.especie.split(" (");
    const nomePopular = parts[0] || "";
    const nomeCientifico = (parts[1] || "").replace(")", "");

    onSave({
      id: coleta?.id || Date.now(),
      nomePopular,
      nomeCientifico,
      dataColeta: form.dataColeta || coleta?.dataColeta || new Date().toLocaleDateString("pt-BR"),
      peso: `${form.peso} kg`,
      tipoColeta: form.tipoColeta,
      origem: form.origemValor,
      coletor: form.coletor || "Não informado",
      status: coleta?.status || "Pendente",
    });
    onOpenChange(false);
  };

  const progressSegments = [step >= 1, step >= 2, false];

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[92vh] dark:bg-[#1E2621] dark:border-white/10">
        <DrawerHeader className="text-left pb-2">
          <DrawerTitle>{isEdit ? "Editar Coleta" : "Registrar Nova Coleta"}</DrawerTitle>
          <DrawerDescription>
            Etapa {step} de 3: {step === 1 ? "Dados da Coleta" : "Origem"}
          </DrawerDescription>
        </DrawerHeader>

        {/* Progress */}
        <div className="flex gap-2 px-4 pb-3">
          {progressSegments.map((active, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${active ? "bg-[#0F3D26]" : "bg-muted"}`}
            />
          ))}
        </div>

        <div className="px-4 pb-4 space-y-4 overflow-y-auto flex-1">
          {step === 1 && (
            <>
              <div>
                <Label className="text-sm font-medium">
                  Espécie <span className="text-[#E7000B]">*</span>
                </Label>
                <Select value={form.especie} onValueChange={(v) => setForm({ ...form, especie: v })}>
                  <SelectTrigger className="mt-1 h-12">
                    <SelectValue placeholder="Selecione uma espécie..." />
                  </SelectTrigger>
                  <SelectContent>
                    {especiesOptions.map((e) => (
                      <SelectItem key={e} value={e}>{e}</SelectItem>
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
                  className="mt-1 h-12"
                />
              </div>

              <div>
                <Label className="text-sm font-medium">
                  Peso de Sementes (kg) <span className="text-[#E7000B]">*</span>
                </Label>
                <Input
                  placeholder="Ex: 1,7"
                  value={form.peso}
                  onChange={(e) => setForm({ ...form, peso: e.target.value })}
                  className="mt-1 h-12"
                />
              </div>

              <div>
                <Label className="text-sm font-medium">
                  Tipo de Coleta <span className="text-[#E7000B]">*</span>
                </Label>
                <Select value={form.tipoColeta} onValueChange={(v) => setForm({ ...form, tipoColeta: v })}>
                  <SelectTrigger className="mt-1 h-12">
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Coleta Manual">Coleta Manual</SelectItem>
                    <SelectItem value="Coleta com Rede">Coleta com Rede</SelectItem>
                    <SelectItem value="Coleta Mecanizada">Coleta Mecanizada</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium">Coletor</Label>
                <Input
                  placeholder="Nome do coletor"
                  value={form.coletor}
                  onChange={(e) => setForm({ ...form, coletor: e.target.value })}
                  className="mt-1 h-12"
                />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <p className="text-sm text-muted-foreground">Selecione a origem da coleta</p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, origemTipo: "matriz", origemValor: "" })}
                  className={`p-4 rounded-lg border text-left transition-all duration-200 ${
                    form.origemTipo === "matriz"
                      ? "border-[#0F3D26] bg-[#0F3D26]/5 dark:bg-[#0F3D26]/20"
                      : "border-border dark:border-white/10"
                  }`}
                >
                  <p className="font-semibold text-foreground text-sm">Árvore Matriz</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Matriz cadastrada</p>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, origemTipo: "propriedade", origemValor: "" })}
                  className={`p-4 rounded-lg border text-left transition-all duration-200 ${
                    form.origemTipo === "propriedade"
                      ? "border-[#0F3D26] bg-[#0F3D26]/5 dark:bg-[#0F3D26]/20"
                      : "border-border dark:border-white/10"
                  }`}
                >
                  <p className="font-semibold text-foreground text-sm">Propriedade</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Local de coleta</p>
                </button>
              </div>

              <div>
                <Label className="text-sm font-medium">
                  {form.origemTipo === "matriz" ? "Árvore Matriz" : "Propriedade"}{" "}
                  <span className="text-[#E7000B]">*</span>
                </Label>
                <Select value={form.origemValor} onValueChange={(v) => setForm({ ...form, origemValor: v })}>
                  <SelectTrigger className="mt-1 h-12">
                    <SelectValue
                      placeholder={form.origemTipo === "matriz" ? "Selecione uma matriz..." : "Selecione uma propriedade..."}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {(form.origemTipo === "matriz" ? matrizesOptions : propriedadesOptions).map((opt) => (
                      <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-border dark:border-white/10 flex gap-3">
          {step > 1 && (
            <Button
              variant="outline"
              className="flex-1 h-12"
              onClick={() => setStep(step - 1)}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Voltar
            </Button>
          )}
          {step < 2 ? (
            <Button
              className="flex-1 h-12 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
              onClick={() => setStep(2)}
            >
              Próximo
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button
              className="flex-1 h-12 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
              onClick={handleSave}
            >
              {isEdit ? "Salvar Alterações" : "Registrar Coleta"}
            </Button>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
