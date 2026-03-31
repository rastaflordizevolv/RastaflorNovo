import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { Plus, Pencil, Trash2, AlertTriangle, Search, Image, ChevronDown } from "lucide-react";
import { RestauracaoTopbar } from "@/components/restauracao/RestauracaoTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { NovoProjetoModal } from "@/components/restauracao/NovoProjetoModal";
import { AtividadeModal } from "@/components/restauracao/AtividadeModal";
import { PlantioModal } from "@/components/restauracao/PlantioModal";
import { TarefaModal } from "@/components/restauracao/TarefaModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import forestImg from "@/assets/forest-project.jpg";

type AtividadeTab = "atividades" | "plantios" | "tarefas";

const statusBadge: Record<string, string> = {
  "Em Andamento": "bg-[#DBFCE7] text-[#016630] border-transparent hover:bg-[#DBFCE7]",
  Pendente: "bg-[#FEF9C2] text-[#1A1A1A] border-transparent hover:bg-[#FEF9C2]",
  Finalizada: "bg-[#FFE2E2] text-[#E7000B] border-transparent hover:bg-[#FFE2E2]",
};

const prioridadeBadge: Record<string, string> = {
  High: "bg-[#FFE2E2] text-[#E7000B] border-transparent hover:bg-[#FFE2E2]",
  Alta: "bg-[#FFE2E2] text-[#E7000B] border-transparent hover:bg-[#FFE2E2]",
  Medium: "bg-[#FEF9C2] text-[#1A1A1A] border-transparent hover:bg-[#FEF9C2]",
  Média: "bg-[#FEF9C2] text-[#1A1A1A] border-transparent hover:bg-[#FEF9C2]",
  Low: "bg-[#DBFCE7] text-[#016630] border-transparent hover:bg-[#DBFCE7]",
  Baixa: "bg-[#DBFCE7] text-[#016630] border-transparent hover:bg-[#DBFCE7]",
};

const tabs: { key: AtividadeTab; label: string }[] = [
  { key: "atividades", label: "Atividades" },
  { key: "plantios", label: "Registro de Plantios" },
  { key: "tarefas", label: "Tarefas" },
];

export default function Projetos() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const empresaId = useEmpresaId();
  const [dicasOpen, setDicasOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AtividadeTab>("atividades");
  const [search, setSearch] = useState("");
  const [deleteItem, setDeleteItem] = useState<{ id: string; nome: string; table: string } | null>(null);
  const [novoProjetoOpen, setNovoProjetoOpen] = useState(false);
  const [atividadeOpen, setAtividadeOpen] = useState(false);
  const [editAtividade, setEditAtividade] = useState<any>(null);
  const [plantioOpen, setPlantioOpen] = useState(false);
  const [editPlantio, setEditPlantio] = useState<any>(null);
  const [tarefaOpen, setTarefaOpen] = useState(false);
  const [editTarefa, setEditTarefa] = useState<any>(null);
  const [bugOpen, setBugOpen] = useState(false);

  const { data: projetos = [] } = useQuery({
    queryKey: ["projetos_restauracao", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("projetos_restauracao").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const { data: atividades = [] } = useQuery({
    queryKey: ["atividades_projeto", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("atividades_projeto").select("*, projetos_restauracao(nome)").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const { data: plantios = [] } = useQuery({
    queryKey: ["plantios_projeto", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("plantios_projeto").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const { data: tarefas = [] } = useQuery({
    queryKey: ["tarefas_projeto_list", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("tarefas_projeto").select("*, projetos_restauracao(nome), users!tarefas_projeto_responsavel_id_fkey(nome)").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const { data: propriedadesCount = 0 } = useQuery({
    queryKey: ["propriedades_count", empresaId],
    queryFn: async () => {
      const { count, error } = await supabase.from("propriedades").select("*", { count: "exact", head: true });
      if (error) throw error;
      return count || 0;
    },
    enabled: !!empresaId,
  });

  const totalHectares = plantios.reduce((sum: number, p: any) => sum + (Number(p.hectares_plantados) || 0), 0);

  const createProjetoMutation = useMutation({
    mutationFn: async (data: any) => {
      const { error } = await supabase.from("projetos_restauracao").insert({
        nome: data.nome,
        meta_hectares: data.metaHectares ? Number(data.metaHectares) : null,
        etapa: data.etapaInicial || null,
        empresa_id: empresaId,
        data_inicio: new Date().toISOString().split("T")[0],
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projetos_restauracao"] });
      toast.success("Projeto criado!");
      setNovoProjetoOpen(false);
    },
    onError: () => toast.error("Erro ao criar projeto."),
  });

  const createAtividadeMutation = useMutation({
    mutationFn: async (data: any) => {
      const { error } = await supabase.from("atividades_projeto").insert({
        projeto_id: data.projeto,
        tipo: data.tipoAtividade,
        data_atividade: data.dataAtividade,
        descricao: data.descricao,
        observacao: data.observacao || null,
        empresa_id: empresaId,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["atividades_projeto"] });
      toast.success("Atividade registrada!");
      setAtividadeOpen(false);
      setEditAtividade(null);
    },
    onError: () => toast.error("Erro ao salvar atividade."),
  });

  const createPlantioMutation = useMutation({
    mutationFn: async (data: any) => {
      const { error } = await supabase.from("plantios_projeto").insert({
        projeto_id: data.projeto_id,
        area_texto: data.area,
        hectares_plantados: Number(data.hectares),
        modelo_restauracao: data.modelo,
        numero_mudas: data.mudas ? Number(data.mudas) : 0,
        volume_sementes_kg: data.sementes ? Number(data.sementes) : 0,
        data_plantio: data.data,
        empresa_id: empresaId,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plantios_projeto"] });
      toast.success("Plantio registrado!");
      setPlantioOpen(false);
      setEditPlantio(null);
    },
    onError: () => toast.error("Erro ao salvar plantio."),
  });

  const createTarefaMutation = useMutation({
    mutationFn: async (data: any) => {
      const { error } = await supabase.from("tarefas_projeto").insert({
        nome: data.nome,
        descricao: data.descricao || null,
        projeto_id: data.projeto_id,
        responsavel_id: data.responsavel_id || null,
        prioridade: data.prioridade,
        status: data.status,
        prazo: data.prazo,
        empresa_id: empresaId,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tarefas_projeto_list"] });
      queryClient.invalidateQueries({ queryKey: ["tarefas_projeto"] });
      toast.success("Tarefa criada!");
      setTarefaOpen(false);
      setEditTarefa(null);
    },
    onError: () => toast.error("Erro ao salvar tarefa."),
  });

  const deleteMutation = useMutation({
    mutationFn: async ({ id, table }: { id: string; table: string }) => {
      const { error } = await supabase.from(table as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projetos_restauracao"] });
      queryClient.invalidateQueries({ queryKey: ["atividades_projeto"] });
      queryClient.invalidateQueries({ queryKey: ["plantios_projeto"] });
      queryClient.invalidateQueries({ queryKey: ["tarefas_projeto_list"] });
      toast.success("Item excluído!");
      setDeleteItem(null);
    },
    onError: () => toast.error("Erro ao excluir."),
  });

  const kpis = [
    { label: "Projetos Ativos", value: projetos.filter((p: any) => p.status === "Ativo").length },
    { label: "Propriedades Cadastradas", value: propriedadesCount },
    { label: "Total de Área Restaurada", value: totalHectares.toFixed(1), suffix: "Ha" },
  ];

  return (
    <>
      <RestauracaoTopbar onDicasClick={() => setDicasOpen(true)} />
      <div className="flex-1 p-6 lg:p-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Projetos</h1>
          <p className="text-muted-foreground text-sm">Gerencie seus projetos de restauração</p>
          <span className="text-xs text-muted-foreground">Início &gt; Projetos</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {kpis.map((kpi) => (
            <Card key={kpi.label} className="transition-all duration-300 hover:scale-[1.02] hover:shadow-lg dark:bg-[#1E2621] dark:border-white/10">
              <CardContent className="p-5">
                <p className="text-sm text-muted-foreground dark:text-white/60">{kpi.label}</p>
                <p className="text-3xl font-bold text-foreground dark:text-white mt-1">
                  {kpi.value}
                  {kpi.suffix && <span className="text-base font-normal ml-1 text-muted-foreground">{kpi.suffix}</span>}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">Seus Projetos</h2>
            <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]" onClick={() => setNovoProjetoOpen(true)}>
              <Plus className="w-4 h-4 mr-1" /> Novo Projeto
            </Button>
          </div>

          {projetos.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">Nenhum projeto encontrado.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {projetos.map((projeto: any) => (
                <Card key={projeto.id} className="overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-lg dark:bg-[#1E2621] dark:border-white/10">
                  <div className="h-40 overflow-hidden">
                    <img src={forestImg} alt="Projeto florestal" className="w-full h-full object-cover" />
                  </div>
                  <CardContent className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold text-foreground dark:text-white">{projeto.nome}</h3>
                      <p className="text-xs text-muted-foreground dark:text-white/60">
                        Criado em {projeto.created_at ? new Date(projeto.created_at).toLocaleDateString("pt-BR") : "—"}
                      </p>
                    </div>
                    <Badge className="bg-[#DBFCE7] text-[#016630] border-transparent hover:bg-[#DBFCE7]">
                      ETAPA: {projeto.etapa || "—"}
                    </Badge>
                    <Button variant="outline" className="w-full border-[#0F3D26]/20 text-foreground dark:border-white/20 dark:text-white hover:bg-[#0F3D26]/5 dark:hover:bg-white/5 transition-all duration-300" onClick={() => navigate(`/restauracao/projetos/${projeto.id}`)}>
                      Gerenciar Projeto
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2">
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${activeTab === tab.key ? "bg-[#0F3D26] text-white" : "text-muted-foreground hover:bg-muted"}`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 dark:bg-[#1E2621] dark:border-white/10" />
        </div>

        {/* Atividades */}
        {activeTab === "atividades" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-foreground">Atividades Registradas</h2>
              <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white" onClick={() => { setEditAtividade(null); setAtividadeOpen(true); }}>
                <Plus className="w-4 h-4 mr-1" /> Adicionar Nova Atividade
              </Button>
            </div>
            <Card className="dark:bg-[#1E2621] dark:border-white/10">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent bg-[#F8F8F8] dark:bg-[#0F3D26]/30">
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Projeto</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Tipo</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Descrição</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Data</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {atividades.length === 0 ? (
                        <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Nenhuma atividade.</TableCell></TableRow>
                      ) : atividades.map((a: any) => (
                        <TableRow key={a.id} className="hover:bg-muted/50 dark:hover:bg-white/5 transition-colors">
                          <TableCell className="font-medium text-foreground dark:text-white">{a.projetos_restauracao?.nome || "—"}</TableCell>
                          <TableCell className="text-muted-foreground dark:text-white/70">{a.tipo}</TableCell>
                          <TableCell className="text-muted-foreground dark:text-white/70">{a.descricao || "—"}</TableCell>
                          <TableCell className="text-muted-foreground dark:text-white/70">{a.data_atividade}</TableCell>
                          <TableCell>
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-[#E7000B] hover:text-[#E7000B]" onClick={() => setDeleteItem({ id: a.id, nome: a.tipo, table: "atividades_projeto" })}>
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
        )}

        {/* Plantios */}
        {activeTab === "plantios" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-foreground">Registro de Plantios</h2>
              <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white" onClick={() => { setEditPlantio(null); setPlantioOpen(true); }}>
                <Plus className="w-4 h-4 mr-1" /> Adicionar Novo Plantio
              </Button>
            </div>
            <Card className="dark:bg-[#1E2621] dark:border-white/10">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent bg-[#F8F8F8] dark:bg-[#0F3D26]/30">
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Área</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Hectares</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Modelo</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Mudas</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Sementes</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Data</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {plantios.length === 0 ? (
                        <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Nenhum plantio.</TableCell></TableRow>
                      ) : plantios.map((p: any) => (
                        <TableRow key={p.id} className="hover:bg-muted/50 dark:hover:bg-white/5 transition-colors">
                          <TableCell className="font-medium text-foreground dark:text-white">{p.area_texto || "—"}</TableCell>
                          <TableCell className="text-muted-foreground dark:text-white/70">{p.hectares_plantados} ha</TableCell>
                          <TableCell className="text-muted-foreground dark:text-white/70">{p.modelo_restauracao || "—"}</TableCell>
                          <TableCell className="text-muted-foreground dark:text-white/70">{p.numero_mudas || 0}</TableCell>
                          <TableCell className="text-muted-foreground dark:text-white/70">{p.volume_sementes_kg || 0} Kg</TableCell>
                          <TableCell className="text-muted-foreground dark:text-white/70">{p.data_plantio}</TableCell>
                          <TableCell>
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-[#E7000B] hover:text-[#E7000B]" onClick={() => setDeleteItem({ id: p.id, nome: p.area_texto || "Plantio", table: "plantios_projeto" })}>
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
        )}

        {/* Tarefas */}
        {activeTab === "tarefas" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-foreground">Todas as Tarefas</h2>
              <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white" onClick={() => { setEditTarefa(null); setTarefaOpen(true); }}>
                <Plus className="w-4 h-4 mr-1" /> Criar nova tarefa
              </Button>
            </div>
            <Card className="dark:bg-[#1E2621] dark:border-white/10">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent bg-[#F8F8F8] dark:bg-[#0F3D26]/30">
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Tarefa</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Status</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Prioridade</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Projeto</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Prazo</TableHead>
                        <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tarefas.length === 0 ? (
                        <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Nenhuma tarefa.</TableCell></TableRow>
                      ) : tarefas.map((t: any) => (
                        <TableRow key={t.id} className="hover:bg-muted/50 dark:hover:bg-white/5 transition-colors">
                          <TableCell className="font-medium text-foreground dark:text-white">{t.nome}</TableCell>
                          <TableCell>{t.status && <Badge className={statusBadge[t.status] || ""}>{t.status}</Badge>}</TableCell>
                          <TableCell>{t.prioridade && <Badge className={prioridadeBadge[t.prioridade] || ""}>{t.prioridade}</Badge>}</TableCell>
                          <TableCell className="text-muted-foreground dark:text-white/70">{t.projetos_restauracao?.nome || "—"}</TableCell>
                          <TableCell className="text-muted-foreground dark:text-white/70">{t.prazo || "—"}</TableCell>
                          <TableCell>
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-[#E7000B] hover:text-[#E7000B]" onClick={() => setDeleteItem({ id: t.id, nome: t.nome, table: "tarefas_projeto" })}>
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
        )}

        <button className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white flex items-center justify-center shadow-lg hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110 z-40" onClick={() => setBugOpen(true)}>
          <AlertTriangle className="w-6 h-6" />
        </button>
      </div>

      <NovoProjetoModal open={novoProjetoOpen} onOpenChange={setNovoProjetoOpen} onSave={(data) => createProjetoMutation.mutate(data)} />
      <AtividadeModal open={atividadeOpen} onOpenChange={(o) => { setAtividadeOpen(o); if (!o) setEditAtividade(null); }} atividade={editAtividade} onSave={(data) => createAtividadeMutation.mutate(data)} />
      <PlantioModal open={plantioOpen} onOpenChange={(o) => { setPlantioOpen(o); if (!o) setEditPlantio(null); }} plantio={editPlantio} onSave={(data) => createPlantioMutation.mutate(data)} />
      <TarefaModal open={tarefaOpen} onOpenChange={(o) => { setTarefaOpen(o); if (!o) setEditTarefa(null); }} tarefa={editTarefa} onSave={(data) => createTarefaMutation.mutate(data)} />
      <ConfirmDeleteDialog
        open={!!deleteItem}
        onOpenChange={(o) => !o && setDeleteItem(null)}
        title="Excluir item"
        description={`Tem certeza que deseja excluir "${deleteItem?.nome}"?`}
        onConfirm={() => deleteItem && deleteMutation.mutate({ id: deleteItem.id, table: deleteItem.table })}
      />
      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </>
  );
}
