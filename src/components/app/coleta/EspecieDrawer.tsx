import { useState, useEffect } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import type { EspecieData } from "@/components/coleta/EditEspecieModal";

interface EspecieDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  especie?: EspecieData | null;
  onSave: (data: EspecieData) => void;
}

const emptyForm: Omit<EspecieData, "id"> = {
  nomePopular: "",
  nomeCientifico: "",
  familiaBotanica: "",
  genero: "",
  biomaOrigem: "",
  categoriaSucessional: "",
  statusConservacao: "",
  observacoes: "",
  status: "Ativa",
};

export function EspecieDrawer({ open, onOpenChange, especie, onSave }: EspecieDrawerProps) {
  const isEdit = !!especie;
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (especie) {
      const { id, ...rest } = especie;
      setForm(rest);
    } else {
      setForm(emptyForm);
    }
  }, [especie, open]);

  const handleSave = () => {
    onSave({
      id: especie?.id ?? Date.now(),
      ...form,
    });
    onOpenChange(false);
  };

  const set = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[92vh] dark:bg-[#1E2621] dark:border-white/10">
        <DrawerHeader className="text-left border-b border-border dark:border-white/10 pb-3">
          <DrawerTitle className="text-lg font-semibold text-foreground">
            {isEdit ? "Editar Espécie" : "Adicionar Nova Espécie"}
          </DrawerTitle>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {/* Identificação */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Identificação</h3>
            <div>
              <Label className="text-sm">Nome Popular *</Label>
              <Input
                placeholder="Ex: Ipê-amarelo"
                value={form.nomePopular}
                onChange={(e) => set("nomePopular", e.target.value)}
                className="mt-1 h-12"
              />
            </div>
            <div>
              <Label className="text-sm">Nome Científico *</Label>
              <Input
                placeholder="Ex: Handroanthus chrysotrichus"
                value={form.nomeCientifico}
                onChange={(e) => set("nomeCientifico", e.target.value)}
                className="mt-1 h-12"
              />
            </div>
            <div>
              <Label className="text-sm">Família Botânica *</Label>
              <Input
                placeholder="Ex: Bignoniaceae"
                value={form.familiaBotanica}
                onChange={(e) => set("familiaBotanica", e.target.value)}
                className="mt-1 h-12"
              />
            </div>
            <div>
              <Label className="text-sm">Gênero</Label>
              <Input
                placeholder="Ex: Handroanthus"
                value={form.genero}
                onChange={(e) => set("genero", e.target.value)}
                className="mt-1 h-12"
              />
            </div>
          </div>

          {/* Classificação Ecológica */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Classificação Ecológica</h3>
            <div>
              <Label className="text-sm">Bioma de Origem *</Label>
              <Select value={form.biomaOrigem} onValueChange={(v) => set("biomaOrigem", v)}>
                <SelectTrigger className="mt-1 h-12">
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mata_atlantica">Mata Atlântica</SelectItem>
                  <SelectItem value="cerrado">Cerrado</SelectItem>
                  <SelectItem value="amazonia">Amazônia</SelectItem>
                  <SelectItem value="caatinga">Caatinga</SelectItem>
                  <SelectItem value="pampa">Pampa</SelectItem>
                  <SelectItem value="pantanal">Pantanal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm">Classe Sucessional</Label>
              <div className="mt-2 space-y-2">
                {[
                  { value: "pioneira", label: "Pioneira" },
                  { value: "secundaria_inicial", label: "Secundária Inicial" },
                  { value: "secundaria_tardia", label: "Secundária Tardia" },
                  { value: "climax", label: "Clímax" },
                ].map((opt) => (
                  <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                    <Checkbox
                      checked={form.categoriaSucessional.split(",").filter(Boolean).includes(opt.value)}
                      onCheckedChange={(checked) => {
                        const current = form.categoriaSucessional.split(",").filter(Boolean);
                        const updated = checked
                          ? [...current, opt.value]
                          : current.filter((v: string) => v !== opt.value);
                        set("categoriaSucessional", updated.join(","));
                      }}
                    />
                    <span className="text-sm">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-sm">Status de Conservação</Label>
              <Select value={form.statusConservacao} onValueChange={(v) => set("statusConservacao", v)}>
                <SelectTrigger className="mt-1 h-12">
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lc">Menos Preocupante (LC)</SelectItem>
                  <SelectItem value="nt">Quase Ameaçada (NT)</SelectItem>
                  <SelectItem value="vu">Vulnerável (VU)</SelectItem>
                  <SelectItem value="en">Em Perigo (EN)</SelectItem>
                  <SelectItem value="cr">Criticamente Em Perigo (CR)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Observações */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Informações Adicionais</h3>
            <div>
              <Label className="text-sm">Observações</Label>
              <Textarea
                placeholder="Informações adicionais sobre a espécie..."
                value={form.observacoes}
                onChange={(e) => set("observacoes", e.target.value)}
                className="mt-1 min-h-[100px]"
              />
            </div>
          </div>
        </div>

        <DrawerFooter className="border-t border-border dark:border-white/10 pt-3">
          <Button
            className="w-full h-12 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white text-base font-semibold transition-all duration-300"
            onClick={handleSave}
          >
            {isEdit ? "Salvar Alterações" : "Adicionar Espécie"}
          </Button>
          <Button variant="outline" className="w-full h-12" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
