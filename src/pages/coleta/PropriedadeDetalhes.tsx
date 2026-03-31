import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ColetaTopbar } from "@/components/coleta/ColetaTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { EditPropriedadeModal } from "@/components/restauracao/EditPropriedadeModal";
import { AdicionarAreaModal } from "@/components/restauracao/AdicionarAreaModal";
import { AdicionarMatrizModal } from "@/components/coleta/AdicionarMatrizModal";
import { DetalhesAreaColetaModal } from "@/components/coleta/DetalhesAreaColetaModal";
import { DetalhesMatrizColetaModal } from "@/components/coleta/DetalhesMatrizColetaModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Plus, ArrowLeft, MapPin, BarChart3, TreeDeciduous, Users,
  Navigation, Maximize, CheckCircle, Eye, Pencil, Trash2, AlertTriangle, Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useDeleteMatriz } from "@/hooks/useColetaData";
import { format } from "date-fns";

type TabKey = "geral" | "areas" | "matrizes";

export default function ColetaPropriedadeDetalhes() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tab, setTab] = useState<TabKey>("geral");
  const [dicasOpen, setDicasOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [matrizModalOpen, setMatrizModalOpen] = useState(false);
  const [viewAreaOpen, setViewAreaOpen] = useState(false);
  const [viewMatrizOpen, setViewMatrizOpen] = useState(false);
  const [selectedArea, setSelectedArea] = useState<any>(null);
  const [selectedMatriz, setSelectedMatriz] = useState<any>(null);
  const [editingArea, setEditingArea] = useState<any>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<any>(null);
  const [deleteType, setDeleteType] = useState<"area" | "matriz">("area");

  const deleteMatriz = useDeleteMatriz();

  // Fetch propriedade by ID
  const { data: prop, isLoading: loadingProp } = useQuery({
    queryKey: ["propriedade-detalhe", id],
    queryFn: async () => {
      if (!id) throw new Error("ID não encontrado");
      const { data, error } = await supabase
        .from("propriedades")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Fetch matrizes linked to this propriedade
  const { data: matrizes = [], isLoading: loadingMatrizes } = useQuery({
    queryKey: ["matrizes-propriedade", id],
    queryFn: async () => {
      if (!id) return [];
      const { data, error } = await supabase
        .from("arvores_matrizes")
        .select("*, especies(nome_popular, nome_cientifico)")
        .eq("propriedade_id", id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  // Fetch last coleta date for this propriedade
  const { data: ultimaColeta } = useQuery({
    queryKey: ["ultima-coleta-propriedade", id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("coletas")
        .select("data_coleta")
        .eq("propriedade_id", id)
        .order("data_coleta", { ascending: false })
        .limit(1);
      if (error) throw error;
      return data?.[0]?.data_coleta || null;
    },
    enabled: !!id,
  });

  // Parse areas from areas_associadas string
  const areasFromProp = prop?.areas_associadas
    ? prop.areas_associadas.split(",").map((a: string, i: number) => ({
        id: `AREA-${String(i + 1).padStart(3, "0")}`,
        nome: a.trim(),
        tamanho: "-",
        matrizes: matrizes.filter((m: any) => m.local_texto === a.trim()).length,
        status: "Ativa",
      }))
    : [];

  const numMatrizes = matrizes.length;
  const numAreas = prop?.num_areas || areasFromProp.length || 0;

  const tabs: { key: TabKey; label: string; icon: any }[] = [
    { key: "geral", label: "Visão Geral", icon: Users },
    { key: "areas", label: "Áreas de Restauração", icon: BarChart3 },
    { key: "matrizes", label: "Árvores Matrizes", icon: TreeDeciduous },
  ];

  const handleDeleteConfirm = () => {
    if (deleteType === "matriz" && deletingItem?.id) {
      deleteMatriz.mutate(deletingItem.id, {
        onSuccess: () => {
          toast.success("Matriz excluída com sucesso");
          setDeleteOpen(false);
          setDeletingItem(null);
        },
      });
    } else {
      toast.success("Área excluída com sucesso");
      setDeleteOpen(false);
      setDeletingItem(null);
    }
  };

  const statusBadge = (status: string) => {
    const isActive = status === "Ativa" || status === "Ativo";
    return (
      <span className={cn(
        "px-2.5 py-1 rounded-full text-xs font-medium",
        isActive ? "bg-[#DBFCE7] text-[#016630]" : "bg-[#FEF9C2] text-[#92400E]"
      )}>
        {status || "Ativa"}
      </span>
    );
  };

  if (loadingProp) {
    return (
      <>
        <ColetaTopbar onDicasClick={() => {}} />
        <div className="flex-1 flex items-center justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-[#016630]" />
        </div>
      </>
    );
  }

  if (!prop) {
    return (
      <>
        <ColetaTopbar onDicasClick={() => {}} />
        <div className="flex-1 flex flex-col items-center justify-center p-12 gap-4">
          <p className="text-muted-foreground">Propriedade não encontrada.</p>
          <Button variant="outline" onClick={() => navigate("/coleta/propriedades")}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <ColetaTopbar onDicasClick={() => setDicasOpen(true)} />
      <div className="flex-1 p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Propriedades & Matrizes</h1>
            <p className="text-muted-foreground text-sm">Gestão unificada de propriedades e árvores matrizes</p>
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
              <span>Início</span><span>{">"}</span><span>Propriedades</span><span>{">"}</span><span>{prop.nome}</span>
            </div>
          </div>
          <Button
            className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
            onClick={() => setModalOpen(true)}
          >
            <Pencil className="w-4 h-4 mr-1" />
            Editar Propriedade
          </Button>
        </div>

        {/* Back link */}
        <button
          onClick={() => navigate("/coleta/propriedades")}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Propriedades
        </button>

        {/* Property info header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0F3D26]/10 dark:bg-white/10 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-[#016630] dark:text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">{prop.nome}</h2>
              <p className="text-sm text-muted-foreground">{prop.municipio} - {prop.estado}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="border border-border rounded-lg px-4 py-2 text-center">
              <div className="flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-[#016630]" />
                <span className="text-xs text-muted-foreground">Áreas</span>
              </div>
              <p className="text-xl font-bold text-card-foreground">{numAreas}</p>
            </div>
            <div className="border border-border rounded-lg px-4 py-2 text-center">
              <div className="flex items-center gap-1.5">
                <TreeDeciduous className="w-4 h-4 text-[#016630]" />
                <span className="text-xs text-muted-foreground">Matrizes</span>
              </div>
              <p className="text-xl font-bold text-card-foreground">{numMatrizes}</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border border-border rounded-xl overflow-hidden">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-all duration-300",
                tab === t.key
                  ? "bg-[#0F3D26] text-white"
                  : "bg-card text-muted-foreground hover:bg-muted dark:hover:bg-white/5"
              )}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {tab === "geral" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-card border border-border rounded-xl p-6 space-y-5">
              <h3 className="font-semibold text-card-foreground">Informações Principais</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-[#016630] mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Proprietários</p>
                    <p className="text-sm font-medium text-card-foreground">{prop.proprietarios || "Não informado"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#016630] mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Localização</p>
                    <p className="text-sm font-medium text-card-foreground">{prop.municipio} - {prop.estado}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Maximize className="w-5 h-5 text-[#016630] mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Área Total</p>
                    <p className="text-sm font-medium text-card-foreground">{prop.area_total ? `${prop.area_total} hectares` : "Não informado"}</p>
                  </div>
                </div>
                {prop.coordenadas_gps && (
                  <div className="flex items-start gap-3">
                    <Navigation className="w-5 h-5 text-[#016630] mt-0.5" />
                    <div>
                      <p className="text-xs text-muted-foreground">Coordenadas GPS</p>
                      <p className="text-sm font-medium text-card-foreground">{prop.coordenadas_gps}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-card-foreground">Resumo de Atividades</h3>
              <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Áreas de Coleta</p>
                  <p className="text-2xl font-bold text-card-foreground">{numAreas}</p>
                </div>
                <BarChart3 className="w-8 h-8 text-[#016630]" />
              </div>
              <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Árvores Matrizes</p>
                  <p className="text-2xl font-bold text-card-foreground">{numMatrizes}</p>
                </div>
                <TreeDeciduous className="w-8 h-8 text-[#016630]" />
              </div>
              <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Última Coleta</p>
                  <p className="text-2xl font-bold text-card-foreground">
                    {ultimaColeta ? format(new Date(ultimaColeta), "dd/MM/yyyy") : "Nenhuma"}
                  </p>
                </div>
                <CheckCircle className="w-8 h-8 text-[#016630]" />
              </div>
            </div>
          </div>
        )}

        {tab === "areas" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="font-semibold text-foreground">Áreas de Restauração da Propriedade</h3>
                <p className="text-sm text-muted-foreground">Gerenciamento de áreas cadastradas em {prop.nome}</p>
              </div>
              <Button
                className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
                onClick={() => { setEditingArea(null); setAreaModalOpen(true); }}
              >
                <Plus className="w-4 h-4 mr-1" />
                Adicionar Nova Área
              </Button>
            </div>
            <div className="bg-card border border-border rounded-xl overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50 dark:bg-white/5">
                    <TableHead>ID</TableHead>
                    <TableHead>Nome da Área</TableHead>
                    <TableHead className="text-center">Nº de Matrizes</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {areasFromProp.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        Nenhuma área cadastrada
                      </TableCell>
                    </TableRow>
                  ) : (
                    areasFromProp.map((area: any) => (
                      <TableRow key={area.id} className="hover:bg-muted/30 dark:hover:bg-white/5 transition-colors">
                        <TableCell className="font-medium text-card-foreground">{area.id}</TableCell>
                        <TableCell className="text-card-foreground">{area.nome}</TableCell>
                        <TableCell className="text-center text-card-foreground">{area.matrizes}</TableCell>
                        <TableCell>{statusBadge(area.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => { setSelectedArea(area); setViewAreaOpen(true); }}
                              className="p-2 rounded-lg hover:bg-muted dark:hover:bg-white/10 transition-colors"
                            >
                              <Eye className="w-4 h-4 text-muted-foreground" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {tab === "matrizes" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="font-semibold text-foreground">Árvores Matrizes da Propriedade</h3>
                <p className="text-sm text-muted-foreground">Gerenciamento de matrizes cadastradas em {prop.nome}</p>
              </div>
              <Button
                className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
                onClick={() => setMatrizModalOpen(true)}
              >
                <Plus className="w-4 h-4 mr-1" />
                Adicionar Nova Matriz
              </Button>
            </div>
            <div className="bg-card border border-border rounded-xl overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50 dark:bg-white/5">
                    <TableHead>Identificação</TableHead>
                    <TableHead>Espécie</TableHead>
                    <TableHead>Fenologia</TableHead>
                    <TableHead>Data Cadastro</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loadingMatrizes ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <Loader2 className="w-5 h-5 animate-spin mx-auto text-[#016630]" />
                      </TableCell>
                    </TableRow>
                  ) : matrizes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        Nenhuma matriz cadastrada nesta propriedade
                      </TableCell>
                    </TableRow>
                  ) : (
                    matrizes.map((mat: any) => (
                      <TableRow key={mat.id} className="hover:bg-muted/30 dark:hover:bg-white/5 transition-colors">
                        <TableCell className="font-medium text-card-foreground">{mat.num_identificacao}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-[#016630]">{mat.especies?.nome_popular || "-"}</p>
                            <p className="text-xs text-muted-foreground italic">{mat.especies?.nome_cientifico || ""}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-card-foreground">{mat.etapa_fenologia || "-"}</TableCell>
                        <TableCell className="text-card-foreground">
                          {mat.data_registro ? format(new Date(mat.data_registro), "dd/MM/yyyy") : "-"}
                        </TableCell>
                        <TableCell>{statusBadge("Ativa")}</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => { setSelectedMatriz(mat); setViewMatrizOpen(true); }}
                              className="p-2 rounded-lg hover:bg-muted dark:hover:bg-white/10 transition-colors"
                            >
                              <Eye className="w-4 h-4 text-muted-foreground" />
                            </button>
                            <button
                              onClick={() => { setDeletingItem(mat); setDeleteType("matriz"); setDeleteOpen(true); }}
                              className="p-2 rounded-lg hover:bg-muted dark:hover:bg-white/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4 text-[#E7000B]" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </div>

      <EditPropriedadeModal open={modalOpen} onOpenChange={setModalOpen} propriedade={prop} />
      <AdicionarAreaModal
        open={areaModalOpen}
        onOpenChange={setAreaModalOpen}
        nomePropriedade={prop.nome}
        areaData={editingArea}
        onSave={() => { toast.success("Área salva com sucesso"); }}
      />
      <AdicionarMatrizModal open={matrizModalOpen} onOpenChange={setMatrizModalOpen} />
      <DetalhesAreaColetaModal open={viewAreaOpen} onOpenChange={setViewAreaOpen} area={selectedArea} />
      <DetalhesMatrizColetaModal open={viewMatrizOpen} onOpenChange={setViewMatrizOpen} matriz={selectedMatriz} />
      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Excluir ${deleteType === "area" ? "Área" : "Matriz"}`}
        description={`Tem certeza que deseja excluir "${deletingItem?.nome || deletingItem?.num_identificacao}"? Esta ação não pode ser desfeita.`}
        warningMessage={deleteType === "area" ? "Todas as matrizes associadas a esta área serão desvinculadas." : "Todos os registros de coleta desta matriz serão removidos."}
        showWarningIcon
        onConfirm={handleDeleteConfirm}
      />
      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />

      <button
        onClick={() => setBugOpen(true)}
        className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-[#E7000B] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
      >
        <AlertTriangle className="w-5 h-5" />
      </button>
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </>
  );
}
