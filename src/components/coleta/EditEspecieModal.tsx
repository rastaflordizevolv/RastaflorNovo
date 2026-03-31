import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useUpdateEspecie } from "@/hooks/useColetaData";

export interface EspecieData {
  id: number;
  nomePopular: string;
  nomeCientifico: string;
  familiaBotanica: string;
  genero: string;
  biomaOrigem: string;
  categoriaSucessional: string;
  statusConservacao: string;
  observacoes: string;
  status: "Ativa" | "Inativa";
}

interface EditEspecieModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  especie: EspecieData | null;
  onSave?: (especie: EspecieData) => void;
}

export function EditEspecieModal({ open, onOpenChange, especie, onSave }: EditEspecieModalProps) {
  const [form, setForm] = useState<EspecieData | null>(null);
  const updateEspecie = useUpdateEspecie();

  useEffect(() => {
    if (especie) setForm({ ...especie });
  }, [especie]);

  if (!form) return null;

  const handleSave = () => {
    updateEspecie.mutate(
      {
        id: String(form.id),
        nome_popular: form.nomePopular,
        nome_cientifico: form.nomeCientifico,
        familia_botanica: form.familiaBotanica || undefined,
        genero: form.genero || undefined,
        bioma_origem: form.biomaOrigem || undefined,
        categoria_sucessional: form.categoriaSucessional || undefined,
        status_conservacao: form.statusConservacao || undefined,
        observacoes: form.observacoes || undefined,
      },
      {
        onSuccess: () => {
          onSave?.(form);
          onOpenChange(false);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden flex flex-col dark:bg-[#1E2621] dark:border-white/10 max-h-[90vh] [&>button]:text-white [&>button:hover]:text-white/80">
        <DialogHeader className="bg-[#0F3D26] text-white px-6 py-4 shrink-0">
          <DialogTitle className="text-white text-lg">Editar Espécie</DialogTitle>
        </DialogHeader>

        <div className="flex-1 px-6 py-5 space-y-6 overflow-y-auto">
          {/* Identificação */}
          <div>
            <h3 className="text-base font-semibold text-foreground mb-4">Identificação</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Nome Popular da Espécie *</Label>
                  <Input
                    value={form.nomePopular}
                    onChange={(e) => setForm({ ...form, nomePopular: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium">Nome Científico *</Label>
                  <Input
                    value={form.nomeCientifico}
                    onChange={(e) => setForm({ ...form, nomeCientifico: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Família Botânica *</Label>
                  <Input
                    value={form.familiaBotanica}
                    onChange={(e) => setForm({ ...form, familiaBotanica: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium">Gênero</Label>
                  <Input
                    value={form.genero}
                    onChange={(e) => setForm({ ...form, genero: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Classificação Ecológica */}
          <div>
            <h3 className="text-base font-semibold text-foreground mb-4">Classificação Ecológica</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Bioma de Origem *</Label>
                  <Select value={form.biomaOrigem} onValueChange={(v) => setForm({ ...form, biomaOrigem: v })}>
                    <SelectTrigger className="mt-1">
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
                  <Label className="text-sm font-medium">Classe Sucessional</Label>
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
                              : current.filter((v) => v !== opt.value);
                            setForm({ ...form, categoriaSucessional: updated.join(",") });
                          }}
                        />
                        <span className="text-sm">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Status de Conservação</Label>
                <Select
                  value={form.statusConservacao}
                  onValueChange={(v) => setForm({ ...form, statusConservacao: v })}
                >
                  <SelectTrigger className="mt-1">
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
          </div>

          {/* Informações Adicionais */}
          <div>
            <h3 className="text-base font-semibold text-foreground mb-4">Informações Adicionais</h3>
            <div>
              <Label className="text-sm font-medium">Descrição / Observações</Label>
              <Textarea
                value={form.observacoes}
                onChange={(e) => setForm({ ...form, observacoes: e.target.value })}
                className="mt-1 min-h-[100px]"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-border dark:border-white/10 bg-muted/30 shrink-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
            onClick={handleSave}
            disabled={updateEspecie.isPending}
          >
            {updateEspecie.isPending ? "Salvando..." : "Salvar Alterações"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
