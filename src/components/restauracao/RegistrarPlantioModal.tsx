import { useState } from "react";
import { X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog, DialogContent, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { toast } from "sonner";

const metodos = [
  "Plantio por Mudas",
  "Semeadura Direta",
  "Método Misto (Mudas + Sementes)",
  "Regeneração Natural Assistida",
];

interface RegistrarPlantioModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projetoId: string;
}

export function RegistrarPlantioModal({ open, onOpenChange, projetoId }: RegistrarPlantioModalProps) {
  const empresaId = useEmpresaId();
  const queryClient = useQueryClient();

  const [metodo, setMetodo] = useState("");
  const [especies, setEspecies] = useState("");
  const [dataPlantio, setDataPlantio] = useState("");
  const [espacamento, setEspacamento] = useState("");
  const [nomeArea, setNomeArea] = useState("");
  const [responsavel, setResponsavel] = useState("");
  const [tamanhoArea, setTamanhoArea] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [qtdMudas, setQtdMudas] = useState("");
  const [qtdSementes, setQtdSementes] = useState("");

  const resetForm = () => {
    setMetodo(""); setEspecies(""); setDataPlantio(""); setEspacamento("");
    setNomeArea(""); setResponsavel(""); setTamanhoArea(""); setObservacoes("");
    setQtdMudas(""); setQtdSementes("");
  };

  const mutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("plantios_projeto").insert({
        empresa_id: empresaId!,
        projeto_id: projetoId,
        modelo_restauracao: metodo,
        data_plantio: dataPlantio,
        hectares_plantados: parseFloat(tamanhoArea) || 0,
        numero_mudas: parseInt(qtdMudas) || 0,
        volume_sementes_kg: parseFloat(qtdSementes) || 0,
        area_texto: nomeArea,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plantios_projeto", projetoId] });
      toast.success("Plantio registrado com sucesso!");
      resetForm();
      onOpenChange(false);
    },
    onError: () => toast.error("Erro ao registrar plantio"),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-card p-0 gap-0 [&>button:last-child]:hidden">
        <div className="px-6 pt-6 pb-2 flex items-start justify-between">
          <div>
            <DialogTitle className="text-lg font-semibold text-foreground">Registrar Plantio</DialogTitle>
            <DialogDescription className="sr-only">Formulário para registrar plantio</DialogDescription>
          </div>
          <button onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Método de Plantio *</Label>
              <Select value={metodo} onValueChange={setMetodo}>
                <SelectTrigger><SelectValue placeholder="Selecione o método" /></SelectTrigger>
                <SelectContent>
                  {metodos.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Espécies Utilizadas</Label>
              <Textarea placeholder="Liste as principais espécies plantadas..." rows={3} value={especies} onChange={e => setEspecies(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Data do Plantio *</Label>
              <Input type="date" value={dataPlantio} onChange={e => setDataPlantio(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Espaçamento</Label>
              <Input placeholder="Ex: 3m x 2m" value={espacamento} onChange={e => setEspacamento(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Nome da Área *</Label>
              <Input placeholder="Ex: Área de Nascente" value={nomeArea} onChange={e => setNomeArea(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Responsável Técnico *</Label>
              <Input placeholder="Nome completo" value={responsavel} onChange={e => setResponsavel(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Tamanho da Área (hectares)</Label>
              <Input placeholder="Ex: 12.5" value={tamanhoArea} onChange={e => setTamanhoArea(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Observações</Label>
              <Textarea placeholder="Informações adicionais sobre o plantio..." rows={4} value={observacoes} onChange={e => setObservacoes(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Quantidade de Mudas</Label>
              <Input placeholder="Ex: 1500" value={qtdMudas} onChange={e => setQtdMudas(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Quantidade de Sementes (kg)</Label>
              <Input placeholder="Ex: 45.5" value={qtdSementes} onChange={e => setQtdSementes(e.target.value)} />
            </div>
          </div>

          <p className="text-xs text-muted-foreground">* Preencha pelo menos um: Mudas ou Sementes</p>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button
              className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
              disabled={!metodo || !dataPlantio || !nomeArea || mutation.isPending}
              onClick={() => mutation.mutate()}
            >
              {mutation.isPending ? "Registrando..." : "Registrar Plantio"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
