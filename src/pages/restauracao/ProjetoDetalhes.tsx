import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Building2, MapPin, Sprout, Package, Pencil, Plus, Search,
  Download, Trash2, AlertTriangle, Activity,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { RestauracaoTopbar } from "@/components/restauracao/RestauracaoTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { RegistrarAtividadeModal } from "@/components/restauracao/RegistrarAtividadeModal";
import { RegistrarPlantioModal } from "@/components/restauracao/RegistrarPlantioModal";
import { EditPropriedadeModal } from "@/components/restauracao/EditPropriedadeModal";
import { ContratoModal } from "@/components/restauracao/ContratoModal";
import { NotaFiscalModal } from "@/components/restauracao/NotaFiscalModal";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import forestImg from "@/assets/forest-project.jpg";

type TabKey = "visao-geral" | "contratos" | "notas-fiscais";

const tabItems: { key: TabKey; label: string }[] = [
  { key: "visao-geral", label: "Visão Geral" },
  { key: "contratos", label: "Contratos" },
  { key: "notas-fiscais", label: "Notas Fiscais" },
];

const categoriaBadgeMap: Record<string, string> = {
  "Mudas e Sementes": "bg-[#0F3D26] text-white",
  "Transporte e Logística": "bg-[#4B5563] text-white",
  "Mão de Obra": "bg-[#193CB8] text-white",
  "Insumos": "bg-[#6E11B0] text-white",
  "Equipamentos": "bg-[#777777] text-white",
  "Outros": "bg-muted text-muted-foreground",
};

export default function ProjetoDetalhes() {
  const navigate = useNavigate();
  const { id: projetoId } = useParams<{ id: string }>();
  const empresaId = useEmpresaId();
  const queryClient = useQueryClient();

  const [dicasOpen, setDicasOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("visao-geral");
  const [searchArea, setSearchArea] = useState("");
  const [composicaoFilter, setComposicaoFilter] = useState("todas");
  const [deleteItem, setDeleteItem] = useState<{ id: string; nome: string; tipo: string } | null>(null);

  const [atividadeOpen, setAtividadeOpen] = useState(false);
  const [plantioOpen, setPlantioOpen] = useState(false);
  const [propriedadeOpen, setPropriedadeOpen] = useState(false);
  const [contratoOpen, setContratoOpen] = useState(false);
  const [contratoEditId, setContratoEditId] = useState<string | null>(null);
  const [notaFiscalOpen, setNotaFiscalOpen] = useState(false);
  const [notaFiscalEditId, setNotaFiscalEditId] = useState<string | null>(null);
  const [bugOpen, setBugOpen] = useState(false);

  // Fetch projeto
  const { data: projeto } = useQuery({
    queryKey: ["projeto", projetoId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projetos_restauracao")
        .select("*")
        .eq("id", projetoId!)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!projetoId,
  });

  // Fetch plantios for KPIs
  const { data: plantios = [] } = useQuery({
    queryKey: ["plantios_projeto", projetoId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("plantios_projeto")
        .select("*")
        .eq("projeto_id", projetoId!);
      if (error) throw error;
      return data;
    },
    enabled: !!projetoId,
  });

  // Fetch propriedades
  const { data: propriedades = [] } = useQuery({
    queryKey: ["propriedades", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("propriedades")
        .select("*")
        .order("nome");
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  // Fetch contratos
  const { data: contratos = [] } = useQuery({
    queryKey: ["contratos_projeto", projetoId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contratos_projeto" as any)
        .select("*")
        .eq("projeto_id", projetoId!);
      if (error) throw error;
      return data as any[];
    },
    enabled: !!projetoId,
  });

  // Fetch notas fiscais
  const { data: notasFiscais = [] } = useQuery({
    queryKey: ["notas_fiscais_projeto", projetoId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notas_fiscais_projeto" as any)
        .select("*")
        .eq("projeto_id", projetoId!);
      if (error) throw error;
      return data as any[];
    },
    enabled: !!projetoId,
  });

  // KPI calculations
  const totalHectares = plantios.reduce((sum, p) => sum + Number(p.hectares_plantados || 0), 0);
  const totalMudas = plantios.reduce((sum, p) => sum + Number(p.numero_mudas || 0), 0);
  const totalSementes = plantios.reduce((sum, p) => sum + Number(p.volume_sementes_kg || 0), 0);
  const metaHectares = Number(projeto?.meta_hectares || 0);

  const kpis = [
    {
      label: "Propriedades Associadas", value: String(propriedades.length),
      meta: `Total: ${propriedades.length}`, percent: 100, icon: Building2,
    },
    {
      label: "Hectares Plantados", value: `${totalHectares.toLocaleString("pt-BR")} Ha`,
      meta: metaHectares ? `Meta: ${metaHectares.toLocaleString("pt-BR")} Ha` : "Sem meta",
      percent: metaHectares ? Math.min(100, Math.round((totalHectares / metaHectares) * 100)) : 0, icon: MapPin,
    },
    {
      label: "Mudas Plantadas", value: totalMudas.toLocaleString("pt-BR"),
      meta: `Total registrado`, percent: totalMudas > 0 ? 100 : 0, icon: Sprout,
    },
    {
      label: "Quilos de Sementes", value: `${totalSementes.toLocaleString("pt-BR")} Kg`,
      meta: `Total registrado`, percent: totalSementes > 0 ? 100 : 0, icon: Package,
    },
  ];

  // Modelos de Restauração aggregation
  const modelosMap: Record<string, number> = {};
  plantios.forEach((p) => {
    const modelo = p.modelo_restauracao || "Não definido";
    modelosMap[modelo] = (modelosMap[modelo] || 0) + 1;
  });
  const totalModelos = Object.values(modelosMap).reduce((a, b) => a + b, 0);
  const modelosRestauracao = Object.entries(modelosMap).map(([nome, count]) => ({
    nome, count, percent: totalModelos > 0 ? Math.round((count / totalModelos) * 100) : 0,
  }));

  // Delete mutations
  const deleteContratoMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("contratos_projeto" as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contratos_projeto", projetoId] });
      toast.success("Contrato excluído com sucesso");
    },
  });

  const deleteNfMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("notas_fiscais_projeto" as any).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notas_fiscais_projeto", projetoId] });
      toast.success("Nota fiscal excluída com sucesso");
    },
  });

  const handleDelete = () => {
    if (!deleteItem) return;
    if (deleteItem.tipo === "contrato") deleteContratoMutation.mutate(deleteItem.id);
    else deleteNfMutation.mutate(deleteItem.id);
    setDeleteItem(null);
  };

  const handleEditContrato = (c: any) => {
    setContratoEditId(c.id);
    setContratoOpen(true);
  };
  const handleAddContrato = () => { setContratoEditId(null); setContratoOpen(true); };

  const handleEditNotaFiscal = (nf: any) => {
    setNotaFiscalEditId(nf.id);
    setNotaFiscalOpen(true);
  };
  const handleAddNotaFiscal = () => { setNotaFiscalEditId(null); setNotaFiscalOpen(true); };

  const contratoEdit = contratos.find((c: any) => c.id === contratoEditId) || null;
  const notaFiscalEdit = notasFiscais.find((nf: any) => nf.id === notaFiscalEditId) || null;

  return (
    <>
      <RestauracaoTopbar onDicasClick={() => setDicasOpen(true)} />

      <div className="flex-1 p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Detalhes do Projeto</h1>
          <p className="text-muted-foreground text-sm">Acompanhe o progresso e gerencie as atividades do projeto</p>
          <span className="text-xs text-muted-foreground">
            <button onClick={() => navigate("/restauracao")} className="hover:underline">Início</button>
            {" > "}
            <button onClick={() => navigate("/restauracao/projetos")} className="hover:underline">Projetos</button>
            {" > "}Detalhes do Projeto
          </span>
        </div>

        {/* Hero Image */}
        <div className="rounded-xl overflow-hidden h-48 lg:h-64">
          <img src={forestImg} alt="Projeto florestal" className="w-full h-full object-cover" />
        </div>

        {/* Project Title */}
        <div className="flex items-center gap-3">
          <h2 className="text-2xl lg:text-3xl font-bold text-foreground">
            {projeto?.nome || "Carregando..."}
          </h2>
          <button className="text-muted-foreground hover:text-foreground transition-colors">
            <Pencil className="w-5 h-5" />
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Card key={kpi.label} className="transition-all duration-300 hover:scale-[1.02] hover:shadow-lg dark:bg-[#1E2621] dark:border-white/10">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground dark:text-white/60">{kpi.label}</p>
                      <p className="text-2xl font-bold text-foreground dark:text-white mt-1">{kpi.value}</p>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-muted dark:bg-white/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-muted-foreground dark:text-white/60" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground dark:text-white/50">
                      <span>{kpi.meta}</span>
                      <span className="text-[#016630] dark:text-[#4ade80] font-semibold">{kpi.percent}%</span>
                    </div>
                    <Progress value={kpi.percent} className="h-2 bg-muted dark:bg-white/10 [&>div]:bg-[#0F3D26]" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Tabs */}
        <div className="border-b border-border">
          <div className="flex gap-6">
            {tabItems.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`pb-3 text-sm font-medium transition-colors relative ${
                  activeTab === tab.key ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0F3D26] dark:bg-[#4ade80]" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content: Visão Geral */}
        {activeTab === "visao-geral" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Modelos de Restauração */}
            <Card className="dark:bg-[#1E2621] dark:border-white/10">
              <CardContent className="p-6 space-y-5">
                <h3 className="text-lg font-semibold text-foreground dark:text-white">Modelos de Restauração</h3>
                {modelosRestauracao.length === 0 && (
                  <p className="text-sm text-muted-foreground">Nenhum plantio registrado ainda.</p>
                )}
                {modelosRestauracao.map((m) => (
                  <div key={m.nome} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-foreground dark:text-white">{m.nome}</span>
                      <span className="text-sm font-bold text-foreground dark:text-white">{m.count}</span>
                    </div>
                    <Progress value={m.percent} className="h-2 bg-muted dark:bg-white/10 [&>div]:bg-[#0F3D26]" />
                    <div className="flex items-center justify-between text-xs text-muted-foreground dark:text-white/50">
                      <span>{m.percent}% do projeto</span>
                      <span>{m.count} plantios</span>
                    </div>
                  </div>
                ))}
                {modelosRestauracao.length > 0 && (
                  <div className="border-t border-border pt-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#016630] dark:text-[#4ade80]">Total</span>
                    <span className="text-sm font-bold text-[#016630] dark:text-[#4ade80]">{totalModelos} plantios</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Banco de Áreas */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-foreground dark:text-white">Banco de Áreas</h3>
                <div className="flex items-center gap-2">
                  <Button variant="outline" className="gap-1.5 dark:border-white/20 dark:text-white" onClick={() => setAtividadeOpen(true)}>
                    <Activity className="w-4 h-4" />
                    Registrar Atividade
                  </Button>
                  <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white gap-1.5" onClick={() => setPropriedadeOpen(true)}>
                    <Plus className="w-4 h-4" />
                    Adicionar Nova Propriedade
                  </Button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar uma área..."
                    value={searchArea}
                    onChange={(e) => setSearchArea(e.target.value)}
                    className="pl-10 dark:bg-[#1E2621] dark:border-white/10"
                  />
                </div>
                <Select value={composicaoFilter} onValueChange={setComposicaoFilter}>
                  <SelectTrigger className="w-full sm:w-[220px] dark:bg-[#1E2621] dark:border-white/10">
                    <SelectValue placeholder="Todas as composições" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todas">Todas as composições</SelectItem>
                    <SelectItem value="app">APP</SelectItem>
                    <SelectItem value="reserva">Reserva Legal</SelectItem>
                    <SelectItem value="produtiva">Produtiva</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {propriedades.length === 0 && (
                <p className="text-sm text-muted-foreground py-4">Nenhuma propriedade cadastrada.</p>
              )}

              {propriedades
                .filter((p) => !searchArea || p.nome.toLowerCase().includes(searchArea.toLowerCase()))
                .map((prop) => (
                <Card key={prop.id} className="dark:bg-[#1E2621] dark:border-white/10">
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h4 className="text-lg font-bold text-foreground dark:text-white">{prop.nome}</h4>
                        </div>
                        <div className="space-y-1 text-sm text-muted-foreground dark:text-white/60">
                          {prop.proprietarios && <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" /> Proprietário: {prop.proprietarios}</p>}
                          <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" /> Tamanho total: {prop.area_total ? `${prop.area_total} hectares` : "N/A"}</p>
                          <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" /> {prop.municipio} - {prop.estado}</p>
                        </div>
                      </div>
                      <button
                        className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm transition-colors"
                        onClick={() => setPropriedadeOpen(true)}
                      >
                        <Pencil className="w-4 h-4" />
                        Editar
                      </button>
                    </div>
                    <div className="flex justify-end mt-3">
                      <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white gap-1.5" onClick={() => setPlantioOpen(true)}>
                        <Sprout className="w-4 h-4" />
                        Registrar Plantio
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Tab Content: Contratos */}
        {activeTab === "contratos" && (
          <Card className="dark:bg-[#1E2621] dark:border-white/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-foreground dark:text-white">Contratos</h3>
                <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white gap-1.5" onClick={handleAddContrato}>
                  <Plus className="w-4 h-4" />
                  Adicionar Contrato
                </Button>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent bg-[#F8F8F8] dark:bg-[#0F3D26]/30">
                      <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Nome do Contrato</TableHead>
                      <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Criado Por</TableHead>
                      <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Data</TableHead>
                      <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Arquivo</TableHead>
                      <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {contratos.length === 0 && (
                      <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Nenhum contrato cadastrado</TableCell></TableRow>
                    )}
                    {contratos.map((c: any) => (
                      <TableRow key={c.id} className="hover:bg-muted/50 dark:hover:bg-white/5 transition-colors">
                        <TableCell className="font-medium text-foreground dark:text-white">{c.nome}</TableCell>
                        <TableCell className="text-muted-foreground dark:text-white/70">{c.criado_por || "—"}</TableCell>
                        <TableCell className="text-muted-foreground dark:text-white/70">{c.data ? new Date(c.data).toLocaleDateString("pt-BR") : "—"}</TableCell>
                        <TableCell className="text-muted-foreground dark:text-white/70">
                          {c.arquivo_url ? (
                            <a href={c.arquivo_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-foreground">
                              <Download className="w-3.5 h-3.5" /> Download
                            </a>
                          ) : "—"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => handleEditContrato(c)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-[#E7000B] hover:text-[#E7000B]"
                              onClick={() => setDeleteItem({ id: c.id, nome: c.nome, tipo: "contrato" })}>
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
        )}

        {/* Tab Content: Notas Fiscais */}
        {activeTab === "notas-fiscais" && (
          <Card className="dark:bg-[#1E2621] dark:border-white/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-foreground dark:text-white">Notas Fiscais</h3>
                <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white gap-1.5" onClick={handleAddNotaFiscal}>
                  <Plus className="w-4 h-4" />
                  Adicionar Nota Fiscal
                </Button>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent bg-[#F8F8F8] dark:bg-[#0F3D26]/30">
                      <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">NF Número</TableHead>
                      <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Fornecedor</TableHead>
                      <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Data</TableHead>
                      <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Arquivo</TableHead>
                      <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Total</TableHead>
                      <TableHead className="text-xs uppercase tracking-wider font-semibold text-muted-foreground text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {notasFiscais.length === 0 && (
                      <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">Nenhuma nota fiscal cadastrada</TableCell></TableRow>
                    )}
                    {notasFiscais.map((nf: any) => (
                      <TableRow key={nf.id} className="hover:bg-muted/50 dark:hover:bg-white/5 transition-colors">
                        <TableCell>
                          <div>
                            <span className="font-medium text-foreground dark:text-white">{nf.numero}</span>
                            {nf.categoria && (
                              <Badge className={`ml-2 text-xs ${categoriaBadgeMap[nf.categoria] || "bg-muted text-muted-foreground"}`}>
                                {nf.categoria}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <span className="text-foreground dark:text-white">{nf.fornecedor || "—"}</span>
                            {nf.financiador && <p className="text-xs text-muted-foreground dark:text-white/50">Financiador: {nf.financiador}</p>}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground dark:text-white/70">{nf.data ? new Date(nf.data).toLocaleDateString("pt-BR") : "—"}</TableCell>
                        <TableCell>
                          {nf.arquivo_url ? (
                            <a href={nf.arquivo_url} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5">
                              <Download className="w-3.5 h-3.5" /> Download
                            </a>
                          ) : <span className="text-muted-foreground">—</span>}
                        </TableCell>
                        <TableCell className="font-semibold text-foreground dark:text-white">
                          {nf.total ? `R$ ${Number(nf.total).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}` : "—"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => handleEditNotaFiscal(nf)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-[#E7000B] hover:text-[#E7000B]"
                              onClick={() => setDeleteItem({ id: nf.id, nome: nf.numero, tipo: "nota fiscal" })}>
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
        )}
      </div>

      {/* Floating Alert Button */}
      <button className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white shadow-lg flex items-center justify-center hover:scale-110 transition-transform z-50" onClick={() => setBugOpen(true)}>
        <AlertTriangle className="w-6 h-6" />
      </button>
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />

      {/* Modals */}
      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
      <RegistrarAtividadeModal open={atividadeOpen} onOpenChange={setAtividadeOpen} projetoId={projetoId || ""} />
      <RegistrarPlantioModal open={plantioOpen} onOpenChange={setPlantioOpen} projetoId={projetoId || ""} />
      <EditPropriedadeModal open={propriedadeOpen} onOpenChange={setPropriedadeOpen} />
      <ContratoModal
        open={contratoOpen}
        onOpenChange={setContratoOpen}
        projetoId={projetoId || ""}
        contrato={contratoEdit ? { nome: contratoEdit.nome, criadoPor: contratoEdit.criado_por || "", data: contratoEdit.data || "", arquivo: contratoEdit.arquivo_url || "" } : null}
        editId={contratoEditId}
      />
      <NotaFiscalModal
        open={notaFiscalOpen}
        onOpenChange={setNotaFiscalOpen}
        projetoId={projetoId || ""}
        notaFiscal={notaFiscalEdit ? {
          numero: notaFiscalEdit.numero, data: notaFiscalEdit.data || "", fornecedor: notaFiscalEdit.fornecedor || "",
          categoria: notaFiscalEdit.categoria || "", total: String(notaFiscalEdit.total || ""),
          financiador: notaFiscalEdit.financiador || "", observacoes: notaFiscalEdit.observacoes || "",
          arquivo: notaFiscalEdit.arquivo_url || "",
        } : null}
        editId={notaFiscalEditId}
      />

      <ConfirmDeleteDialog
        open={!!deleteItem}
        onOpenChange={(open) => !open && setDeleteItem(null)}
        title={`Excluir ${deleteItem?.tipo || "item"}`}
        description={`Tem certeza que deseja excluir "${deleteItem?.nome}"? Esta ação não pode ser desfeita.`}
        onConfirm={handleDelete}
      />
    </>
  );
}
