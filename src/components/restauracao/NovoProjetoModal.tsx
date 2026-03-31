import { useState, useCallback } from "react";
import { X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import {
  Dialog, DialogContent, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { FinanciadorModal } from "@/components/restauracao/FinanciadorModal";
import { FornecedorModal } from "@/components/restauracao/FornecedorModal";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface Investimento {
  banco: string;
  bancoId: string;
  valor: string;
}

interface NovoProjetoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: any) => void;
}

const etapas = ["Mobilização", "Planejamento", "Execução", "Monitoramento"];

const steps = [
  { num: 1, label: "Informações do Projeto" },
  { num: 2, label: "Financiamento" },
  { num: 3, label: "Revisão" },
];

export function NovoProjetoModal({ open, onOpenChange, onSave }: NovoProjetoModalProps) {
  const [step, setStep] = useState(1);
  const empresaId = useEmpresaId();
  const queryClient = useQueryClient();

  // Step 1
  const [nome, setNome] = useState("");
  const [tempoExecucao, setTempoExecucao] = useState("");
  const [metaHectares, setMetaHectares] = useState("");
  const [etapaInicial, setEtapaInicial] = useState("");

  // Step 2
  const [bancoSelecionado, setBancoSelecionado] = useState("");
  const [valorInvestido, setValorInvestido] = useState("");
  const [investimentos, setInvestimentos] = useState<Investimento[]>([]);
  const [fornecedorSelecionado, setFornecedorSelecionado] = useState("");

  // Sub-modals
  const [financiadorModalOpen, setFinanciadorModalOpen] = useState(false);
  const [fornecedorModalOpen, setFornecedorModalOpen] = useState(false);

  // Fetch real financiadores & fornecedores
  const { data: financiadores = [] } = useQuery({
    queryKey: ["financiadores", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("financiadores").select("id, nome").order("nome");
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const { data: fornecedores = [] } = useQuery({
    queryKey: ["fornecedores", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("fornecedores").select("id, razao_social, nome_fantasia").order("razao_social");
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const saveFinanciadorMutation = useMutation({
    mutationFn: async (data: any) => {
      if (!empresaId) throw new Error("Empresa não encontrada");
      const { error } = await supabase.from("financiadores").insert({ ...data, empresa_id: empresaId });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["financiadores"] });
      toast.success("Financiador criado!");
      setFinanciadorModalOpen(false);
    },
    onError: () => toast.error("Erro ao criar financiador."),
  });

  const saveFornecedorMutation = useMutation({
    mutationFn: async (data: any) => {
      if (!empresaId) throw new Error("Empresa não encontrada");
      const { error } = await supabase.from("fornecedores").insert({ ...data, empresa_id: empresaId });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fornecedores"] });
      toast.success("Fornecedor criado!");
      setFornecedorModalOpen(false);
    },
    onError: () => toast.error("Erro ao criar fornecedor."),
  });

  const resetForm = useCallback(() => {
    setStep(1);
    setNome(""); setTempoExecucao(""); setMetaHectares(""); setEtapaInicial("");
    setBancoSelecionado(""); setValorInvestido(""); setInvestimentos([]); setFornecedorSelecionado("");
  }, []);

  const handleClose = (o: boolean) => {
    if (!o) resetForm();
    onOpenChange(o);
  };

  const adicionarInvestimento = () => {
    if (bancoSelecionado && valorInvestido) {
      const fin = financiadores.find((f) => f.id === bancoSelecionado);
      setInvestimentos(prev => [...prev, { banco: fin?.nome || bancoSelecionado, bancoId: bancoSelecionado, valor: valorInvestido }]);
      setBancoSelecionado("");
      setValorInvestido("");
    }
  };

  const removerInvestimento = (idx: number) => {
    setInvestimentos(prev => prev.filter((_, i) => i !== idx));
  };

  const handleCriar = () => {
    onSave({ nome, tempoExecucao, metaHectares, etapaInicial, investimentos, fornecedor: fornecedorSelecionado });
    resetForm();
  };

  const fornecedorNome = fornecedores.find((f) => f.id === fornecedorSelecionado);

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card p-0 gap-0 [&>button:last-child]:hidden">
          <DialogDescription className="sr-only">Wizard para criar novo projeto</DialogDescription>

          {/* Stepper */}
          <div className="px-6 pt-6 pb-2">
            <div className="flex items-center justify-center gap-2 text-sm">
              {steps.map((s, i) => (
                <span key={s.num} className="flex items-center gap-2">
                  <span className={`${step === s.num ? "font-bold text-foreground" : "text-muted-foreground"}`}>
                    {s.num}. {s.label}
                  </span>
                  {i < steps.length - 1 && <span className="text-muted-foreground">→</span>}
                </span>
              ))}
            </div>
          </div>

          {/* Step 1 */}
          {step === 1 && (
            <div className="px-6 pb-6 space-y-6">
              <DialogTitle className="text-xl font-bold text-center text-foreground">
                Informações Essenciais do Projeto
              </DialogTitle>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Nome do Projeto *</label>
                  <Input placeholder="Nome do projeto" value={nome} onChange={e => setNome(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Tempo de execução em meses *</label>
                  <Input placeholder="Tempo de execução em meses *" value={tempoExecucao} onChange={e => setTempoExecucao(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Meta de restauração (em hectares) *</label>
                  <Input placeholder="Meta de restauração (em hectares) *" value={metaHectares} onChange={e => setMetaHectares(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Etapa inicial do projeto *</label>
                  <Select value={etapaInicial} onValueChange={setEtapaInicial}>
                    <SelectTrigger><SelectValue placeholder="Selecione uma etapa" /></SelectTrigger>
                    <SelectContent>
                      {etapas.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => handleClose(false)}>Cancelar</Button>
                <Button
                  className="flex-1 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
                  onClick={() => setStep(2)}
                  disabled={!nome || !tempoExecucao || !metaHectares || !etapaInicial}
                >
                  Próximo
                </Button>
              </div>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div className="px-6 pb-6 space-y-6">
              <DialogTitle className="text-xl font-bold text-center text-foreground">
                Financiamento e Fornecedores
              </DialogTitle>

              {/* Investimento */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Investimento</h3>
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Selecione o Financiador</label>
                    <Select value={bancoSelecionado} onValueChange={setBancoSelecionado}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {financiadores.map(f => <SelectItem key={f.id} value={f.id}>{f.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    type="button"
                    className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
                    size="sm"
                    onClick={() => setFinanciadorModalOpen(true)}
                  >
                    + Novo Financiador
                  </Button>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Valor Investido (R$)</label>
                    <Input placeholder="Ex: 50.000,00" value={valorInvestido} onChange={e => setValorInvestido(e.target.value)} />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white" onClick={adicionarInvestimento}>
                    Adicionar Investimento
                  </Button>
                </div>

                {investimentos.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {investimentos.map((inv, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-muted text-sm text-[#016630]">
                        {inv.banco}: R$ {inv.valor}
                        <button onClick={() => removerInvestimento(idx)} className="ml-1 hover:text-destructive">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <hr className="border-border" />

              {/* Fornecedor */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Fornecedor Principal</h3>
                <div className="flex items-end gap-3">
                  <div className="space-y-2 flex-1 max-w-xs">
                    <label className="text-sm font-medium text-foreground">Selecione o Fornecedor</label>
                    <Select value={fornecedorSelecionado} onValueChange={setFornecedorSelecionado}>
                      <SelectTrigger><SelectValue placeholder="Selecione o fornecedor" /></SelectTrigger>
                      <SelectContent>
                        {fornecedores.map(f => (
                          <SelectItem key={f.id} value={f.id}>{f.nome_fantasia || f.razao_social}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <button
                    type="button"
                    className="text-sm underline text-foreground hover:text-primary transition-colors pb-2"
                    onClick={() => setFornecedorModalOpen(true)}
                  >
                    + Adicionar novo fornecedor
                  </button>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>Voltar</Button>
                <Button className="flex-1 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white" onClick={() => setStep(3)}>
                  Próximo
                </Button>
              </div>
            </div>
          )}

          {/* Step 3 - Revisão */}
          {step === 3 && (
            <div className="px-6 pb-6 space-y-6">
              <DialogTitle className="text-xl font-bold text-foreground">
                Revise e Crie seu Projeto
              </DialogTitle>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-foreground">Detalhes do Projeto</h3>
                    <button className="text-sm underline text-foreground hover:text-primary" onClick={() => setStep(1)}>Editar</button>
                  </div>
                  <div className="space-y-3">
                    {[
                      { label: "Nome do Projeto", value: nome },
                      { label: "Tempo de Execução", value: tempoExecucao ? `${tempoExecucao} meses` : "-" },
                      { label: "Meta de Restauração", value: metaHectares ? `${metaHectares} ha` : "-" },
                      { label: "Etapa Inicial", value: etapaInicial },
                    ].map(item => (
                      <div key={item.label} className="flex justify-between py-1 border-b border-border last:border-0">
                        <span className="text-sm text-foreground">{item.label}</span>
                        <span className="text-sm text-muted-foreground">{item.value || "-"}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-foreground">Parceiros</h3>
                    <button className="text-sm underline text-foreground hover:text-primary" onClick={() => setStep(2)}>Editar</button>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between py-1 border-b border-border">
                      <span className="text-sm text-foreground">Investimentos</span>
                      <div className="text-right">
                        {investimentos.length > 0 ? investimentos.map((inv, i) => (
                          <p key={i} className="text-sm text-muted-foreground">{inv.banco}<br/>R$ {inv.valor}</p>
                        )) : <span className="text-sm text-muted-foreground">-</span>}
                      </div>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-sm text-foreground">Fornecedor</span>
                      <span className="text-sm text-muted-foreground">
                        {fornecedorNome?.nome_fantasia || fornecedorNome?.razao_social || "-"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1" onClick={() => setStep(2)}>Voltar</Button>
                <Button
                  className="flex-1 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
                  onClick={handleCriar}
                  disabled={!nome}
                >
                  Criar Projeto
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Sub-modals for inline creation */}
      <FinanciadorModal
        open={financiadorModalOpen}
        onOpenChange={setFinanciadorModalOpen}
        financiador={null}
        onSave={(data) => saveFinanciadorMutation.mutate(data)}
      />
      <FornecedorModal
        open={fornecedorModalOpen}
        onOpenChange={setFornecedorModalOpen}
        fornecedor={null}
        onSave={(data) => saveFornecedorMutation.mutate(data)}
      />
    </>
  );
}
