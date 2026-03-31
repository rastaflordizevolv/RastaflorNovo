import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { Plus, Pencil, Trash2, ClipboardList, Play, CheckCircle, AlertTriangle } from "lucide-react";
import { RestauracaoTopbar } from "@/components/restauracao/RestauracaoTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { TarefaModal } from "@/components/restauracao/TarefaModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

type Prioridade = "Alta" | "Média" | "Baixa";
type TarefaStatus = "Em Andamento" | "Pendente" | "Finalizada";

const prioridadeBadge: Record<Prioridade, string> = {
  Alta: "bg-[#FFE2E2] text-[#E7000B] border-transparent hover:bg-[#FFE2E2]",
  Média: "bg-[#FEF9C2] text-[#1A1A1A] border-transparent hover:bg-[#FEF9C2]",
  Baixa: "bg-[#DBFCE7] text-[#016630] border-transparent hover:bg-[#DBFCE7]",
};

const statusBadge: Record<TarefaStatus, string> = {
  "Em Andamento": "bg-[#DBFCE7] text-[#016630] border-transparent hover:bg-[#DBFCE7]",
  Pendente: "bg-[#FEF9C2] text-[#1A1A1A] border-transparent hover:bg-[#FEF9C2]",
  Finalizada: "bg-[#FFE2E2] text-[#E7000B] border-transparent hover:bg-[#FFE2E2]",
};

export default function Tarefas() {
  const queryClient = useQueryClient();
  const empresaId = useEmpresaId();
  const [dicasOpen, setDicasOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarefa, setEditTarefa] = useState<any>(null);
  const [deleteTarefa, setDeleteTarefa] = useState<any>(null);
  const [bugOpen, setBugOpen] = useState(false);

  const { data: tarefas = [], isLoading } = useQuery({
    queryKey: ["tarefas_projeto", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("tarefas_projeto").select("*, projetos_restauracao(nome), users!tarefas_projeto_responsavel_id_fkey(nome)").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const saveMutation = useMutation({
    mutationFn: async ({ data, id }: { data: any; id?: string }) => {
      const payload = {
        nome: data.nome,
        descricao: data.descricao || null,
        prioridade: data.prioridade,
        status: data.status,
        prazo: data.prazo || null,
        projeto_id: data.projeto_id || null,
        responsavel_id: data.responsavel_id || null,
      };
      if (id) {
        const { error } = await supabase.from("tarefas_projeto").update(payload).eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("tarefas_projeto").insert({ ...payload, empresa_id: empresaId });
        if (error) throw error;
      }
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["tarefas_projeto"] });
      toast.success(vars.id ? "Tarefa atualizada!" : "Tarefa criada!");
      setModalOpen(false);
      setEditTarefa(null);
    },
    onError: () => toast.error("Erro ao salvar tarefa."),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tarefas_projeto").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tarefas_projeto"] });
      toast.success("Tarefa excluída!");
      setDeleteTarefa(null);
    },
    onError: () => toast.error("Erro ao excluir."),
  });

  const totalTarefas = tarefas.length;
  const emAndamento = tarefas.filter((t: any) => t.status === "Em Andamento").length;
  const finalizadas = tarefas.filter((t: any) => t.status === "Finalizada").length;

  const kpis = [
    { label: "Total Tarefas", value: totalTarefas, icon: ClipboardList },
    { label: "Em Andamento", value: emAndamento, icon: Play },
    { label: "Finalizadas", value: finalizadas, icon: CheckCircle },
  ];

  const handleSave = (data: any) => {
    saveMutation.mutate({ data, id: editTarefa?.id });
  };

  return (
    <>
      <RestauracaoTopbar onDicasClick={() => setDicasOpen(true)} />
      <div className="flex-1 p-6 lg:p-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Gerenciamento de Tarefas</h1>
          <p className="text-muted-foreground text-sm">Organize e acompanhe todas as tarefas</p>
          <span className="text-xs text-muted-foreground">Início &gt; Tarefas</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {kpis.map((kpi) => (
            <Card key={kpi.label} className="transition-all duration-300 hover:scale-[1.02] hover:shadow-lg dark:bg-[#1E2621] dark:border-white/10">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#0F3D26]/10 dark:bg-white/10 flex items-center justify-center">
                  <kpi.icon className="w-6 h-6 text-[#0F3D26] dark:text-white" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground dark:text-white/60">{kpi.label}</p>
                  <p className="text-3xl font-bold text-foreground dark:text-white">{kpi.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">Todas Tarefas</h2>
            <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]" onClick={() => { setEditTarefa(null); setModalOpen(true); }}>
              <Plus className="w-4 h-4 mr-1" /> Nova Tarefa
            </Button>
          </div>

          <Card className="dark:bg-[#1E2621] dark:border-white/10">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent bg-[#F8F8F8] dark:bg-[#0F3D26]/30">
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Nome da Tarefa</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Projeto</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Prioridade</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Status</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Prazo</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
                    ) : tarefas.length === 0 ? (
                      <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Nenhuma tarefa encontrada.</TableCell></TableRow>
                    ) : tarefas.map((tarefa: any) => (
                      <TableRow key={tarefa.id} className="hover:bg-muted/50 dark:hover:bg-white/5 transition-colors">
                        <TableCell className="font-medium text-foreground dark:text-white">{tarefa.nome}</TableCell>
                        <TableCell className="text-muted-foreground dark:text-white/70">{tarefa.projetos_restauracao?.nome || "—"}</TableCell>
                        <TableCell>
                          {tarefa.prioridade && <Badge className={prioridadeBadge[tarefa.prioridade as Prioridade] || ""}>{tarefa.prioridade}</Badge>}
                        </TableCell>
                        <TableCell>
                          {tarefa.status && <Badge className={statusBadge[tarefa.status as TarefaStatus] || ""}>{tarefa.status}</Badge>}
                        </TableCell>
                        <TableCell className="text-muted-foreground dark:text-white/70">{tarefa.prazo || "—"}</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => { setEditTarefa({ ...tarefa, projeto: tarefa.projetos_restauracao?.nome || "", responsavel: tarefa.users?.nome || "" }); setModalOpen(true); }}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => setDeleteTarefa(tarefa)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        <button className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white flex items-center justify-center shadow-lg hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110 z-40" onClick={() => setBugOpen(true)}>
          <AlertTriangle className="w-6 h-6" />
        </button>
      </div>

      <TarefaModal
        open={modalOpen}
        onOpenChange={(o) => { if (!o) setEditTarefa(null); setModalOpen(o); }}
        tarefa={editTarefa}
        onSave={handleSave}
      />
      <ConfirmDeleteDialog
        open={!!deleteTarefa}
        onOpenChange={(o) => !o && setDeleteTarefa(null)}
        title="Excluir tarefa"
        description={`Tem certeza que deseja excluir "${deleteTarefa?.nome}"?`}
        onConfirm={() => deleteTarefa && deleteMutation.mutate(deleteTarefa.id)}
      />
      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </>
  );
}
