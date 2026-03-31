import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AdicionarColetaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdicionarColetaModal({ open, onOpenChange }: AdicionarColetaModalProps) {
  const [form, setForm] = useState({
    nomeCientifico: "",
    nomePopular: "",
    familia: "",
    grupoEcologico: "",
    sindromeDispersao: "",
    origem: "",
    ocorrenciaNatural: "",
    bioma: "",
    alturaMedia: "",
    dapMedio: "",
    formaVida: "",
    tipoFolha: "",
    periodoFloracao: "",
    periodoFrutificacao: "",
    observacoes: "",
  });

  const handleSave = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden flex flex-col dark:bg-[#1E2621] dark:border-white/10 max-h-[90vh] [&>button]:text-white [&>button:hover]:text-white/80">
        <DialogHeader className="bg-[#0F3D26] text-white px-6 py-4 shrink-0">
          <DialogTitle className="text-white text-lg">Adicionar Coleta</DialogTitle>
        </DialogHeader>

        <div className="flex-1 px-6 py-5 space-y-6 overflow-y-auto">
          {/* Identificação */}
          <div>
            <h3 className="text-base font-semibold text-foreground mb-4">Identificação</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Nome Científico *</Label>
                <Input
                  placeholder="Ex: Handroanthus impetiginosus"
                  value={form.nomeCientifico}
                  onChange={(e) => setForm({ ...form, nomeCientifico: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Nome Popular *</Label>
                  <Input
                    placeholder="Ex: Ipê-roxo"
                    value={form.nomePopular}
                    onChange={(e) => setForm({ ...form, nomePopular: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium">Família *</Label>
                  <Input
                    placeholder="Ex: Bignoniaceae"
                    value={form.familia}
                    onChange={(e) => setForm({ ...form, familia: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Características Ecológicas */}
          <div>
            <h3 className="text-base font-semibold text-foreground mb-4">Características Ecológicas</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Grupo Ecológico *</Label>
                  <Select value={form.grupoEcologico} onValueChange={(v) => setForm({ ...form, grupoEcologico: v })}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pioneira">Pioneira</SelectItem>
                      <SelectItem value="secundaria_inicial">Secundária Inicial</SelectItem>
                      <SelectItem value="secundaria_tardia">Secundária Tardia</SelectItem>
                      <SelectItem value="climax">Clímax</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-medium">Síndrome de Dispersão *</Label>
                  <Select
                    value={form.sindromeDispersao}
                    onValueChange={(v) => setForm({ ...form, sindromeDispersao: v })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="anemocoria">Anemocoria</SelectItem>
                      <SelectItem value="zoocoria">Zoocoria</SelectItem>
                      <SelectItem value="autocoria">Autocoria</SelectItem>
                      <SelectItem value="hidrocoria">Hidrocoria</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Origem *</Label>
                  <Select value={form.origem} onValueChange={(v) => setForm({ ...form, origem: v })}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nativa">Nativa</SelectItem>
                      <SelectItem value="exotica">Exótica</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-medium">Ocorrência Natural</Label>
                  <Input
                    placeholder="Ex: Mata Atlântica, Cerrado"
                    value={form.ocorrenciaNatural}
                    onChange={(e) => setForm({ ...form, ocorrenciaNatural: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Bioma</Label>
                <Select value={form.bioma} onValueChange={(v) => setForm({ ...form, bioma: v })}>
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
            </div>
          </div>

          {/* Características Morfológicas */}
          <div>
            <h3 className="text-base font-semibold text-foreground mb-4">Características Morfológicas</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Altura Média (metros)</Label>
                  <Input
                    placeholder="Ex: 15.5"
                    value={form.alturaMedia}
                    onChange={(e) => setForm({ ...form, alturaMedia: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium">DAP Médio (cm)</Label>
                  <Input
                    placeholder="Ex: 40.5"
                    value={form.dapMedio}
                    onChange={(e) => setForm({ ...form, dapMedio: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Forma de Vida</Label>
                  <Select value={form.formaVida} onValueChange={(v) => setForm({ ...form, formaVida: v })}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="arvore">Árvore</SelectItem>
                      <SelectItem value="arbusto">Arbusto</SelectItem>
                      <SelectItem value="erva">Erva</SelectItem>
                      <SelectItem value="liana">Liana</SelectItem>
                      <SelectItem value="palmeira">Palmeira</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-medium">Tipo de Folha</Label>
                  <Select value={form.tipoFolha} onValueChange={(v) => setForm({ ...form, tipoFolha: v })}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="simples">Simples</SelectItem>
                      <SelectItem value="composta">Composta</SelectItem>
                      <SelectItem value="bipinada">Bipinada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* Fenologia */}
          <div>
            <h3 className="text-base font-semibold text-foreground mb-4">Fenologia</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Período de Floração</Label>
                  <Input
                    placeholder="Ex: Agosto a Outubro"
                    value={form.periodoFloracao}
                    onChange={(e) => setForm({ ...form, periodoFloracao: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium">Período de Frutificação</Label>
                  <Input
                    placeholder="Ex: Novembro a Janeiro"
                    value={form.periodoFrutificacao}
                    onChange={(e) => setForm({ ...form, periodoFrutificacao: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Observações</Label>
                <Textarea
                  placeholder="Informações adicionais sobre a coleta..."
                  value={form.observacoes}
                  onChange={(e) => setForm({ ...form, observacoes: e.target.value })}
                  className="mt-1 min-h-[100px]"
                />
              </div>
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
          >
            Salvar Coleta
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
