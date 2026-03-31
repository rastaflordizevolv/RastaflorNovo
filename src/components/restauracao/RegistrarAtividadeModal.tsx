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

const tiposAtividade = [
  "Plantio de Mudas",
  "Semeadura Direta",
  "Manutenção",
  "Monitoramento",
  "Controle de Invasoras",
  "Adubação",
  "Irrigação",
  "Outro",
];

interface RegistrarAtividadeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projetoId: string;
}

export function RegistrarAtividadeModal({ open, onOpenChange, projetoId }: RegistrarAtividadeModalProps) {
  const empresaId = useEmpresaId();
  const queryClient = useQueryClient();

  const [tipo, setTipo] = useState("");
  const [nomeArea, setNomeArea] = useState("");
  const [dataAtividade, setDataAtividade] = useState("");
  const [responsavel, setResponsavel] = useState("");
  const [descricao, setDescricao] = useState("");

  const resetForm = () => {
    setTipo(""); setNomeArea(""); setDataAtividade(""); setResponsavel(""); setDescricao("");
  };

  const mutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("atividades_projeto").insert({
        empresa_id: empresaId!,
        projeto_id: projetoId,
        tipo,
        data_atividade: dataAtividade,
        descricao,
        observacao: `Área: ${nomeArea} | Responsável: ${responsavel}`,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["atividades_projeto"] });
      toast.success("Atividade registrada com sucesso!");
      resetForm();
      onOpenChange(false);
    },
    onError: () => toast.error("Erro ao registrar atividade"),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card p-0 gap-0 [&>button:last-child]:hidden">
        <div className="px-6 pt-6 pb-2 flex items-start justify-between">
          <div>
            <DialogTitle className="text-lg font-semibold text-foreground">Registrar Atividade</DialogTitle>
            <DialogDescription className="sr-only">Formulário para registrar atividade</DialogDescription>
          </div>
          <button onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Tipo de Atividade *</Label>
              <Select value={tipo} onValueChange={setTipo}>
                <SelectTrigger><SelectValue placeholder="Selecione o tipo" /></SelectTrigger>
                <SelectContent>
                  {tiposAtividade.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Nome da Área</Label>
              <Input placeholder="Ex: Área de Nascente" value={nomeArea} onChange={e => setNomeArea(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Data da Atividade *</Label>
              <Input type="date" value={dataAtividade} onChange={e => setDataAtividade(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Responsável pela Atividade *</Label>
              <Input placeholder="Nome completo" value={responsavel} onChange={e => setResponsavel(e.target.value)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Descrição da Atividade</Label>
            <Textarea placeholder="Descreva os detalhes da atividade realizada..." rows={4} value={descricao} onChange={e => setDescricao(e.target.value)} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button
              className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
              disabled={!tipo || !dataAtividade || !responsavel || mutation.isPending}
              onClick={() => mutation.mutate()}
            >
              {mutation.isPending ? "Registrando..." : "Registrar Atividade"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
