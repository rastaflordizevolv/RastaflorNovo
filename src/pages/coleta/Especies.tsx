import { useState } from "react";
import { ColetaTopbar } from "@/components/coleta/ColetaTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { NovaEspecieModal } from "@/components/coleta/NovaEspecieModal";
import { EditEspecieModal, type EspecieData } from "@/components/coleta/EditEspecieModal";
import { DetalhesEspecieModal } from "@/components/coleta/DetalhesEspecieModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Plus, Search, Eye, Pencil, Trash2, Sprout, AlertTriangle } from "lucide-react";
import { useEspecies, useDeleteEspecie } from "@/hooks/useColetaData";

export default function Especies() {
  const [dicasOpen, setDicasOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const [novaOpen, setNovaOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [detalhesOpen, setDetalhesOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedEspecie, setSelectedEspecie] = useState<EspecieData | null>(null);
  const [search, setSearch] = useState("");

  const { data: especiesRaw = [], isLoading } = useEspecies();
  const deleteEspecie = useDeleteEspecie();

  // Map DB rows to EspecieData format for existing modals
  const especies: EspecieData[] = especiesRaw.map((e) => ({
    id: e.id as any,
    nomePopular: e.nome_popular,
    nomeCientifico: e.nome_cientifico,
    familiaBotanica: e.familia_botanica || "",
    genero: e.genero || "",
    biomaOrigem: e.bioma_origem || "",
    categoriaSucessional: e.categoria_sucessional || "",
    statusConservacao: e.status_conservacao || "",
    observacoes: e.observacoes || "",
    status: (e.status === "Ativa" ? "Ativa" : "Inativa") as "Ativa" | "Inativa",
  }));

  const filtered = especies.filter(
    (e) =>
      e.nomePopular.toLowerCase().includes(search.toLowerCase()) ||
      e.nomeCientifico.toLowerCase().includes(search.toLowerCase())
  );

  const handleEdit = (esp: EspecieData) => { setSelectedEspecie(esp); setEditOpen(true); };
  const handleView = (esp: EspecieData) => { setSelectedEspecie(esp); setDetalhesOpen(true); };
  const handleDeleteClick = (esp: EspecieData) => { setSelectedEspecie(esp); setDeleteOpen(true); };

  const handleConfirmDelete = () => {
    if (selectedEspecie) {
      deleteEspecie.mutate(String(selectedEspecie.id));
    }
    setDeleteOpen(false);
  };

  return (
    <div className="flex flex-col h-full">
      <ColetaTopbar onDicasClick={() => setDicasOpen(true)} />

      <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
        {/* Page Header */}
        <div>
          <h1 className="text-xl font-semibold text-foreground">Espécies</h1>
          <p className="text-sm text-muted-foreground">Gerencie as espécies</p>
          <p className="text-xs text-muted-foreground mt-1">Início &gt; Espécies</p>
        </div>

        {/* Title + Action */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Gestão de Espécies</h2>
            <p className="text-sm text-muted-foreground">Cadastro e gerenciamento de espécies nativas</p>
          </div>
          <Button
            className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
            onClick={() => setNovaOpen(true)}
          >
            <Plus className="w-4 h-4 mr-1" />
            Adicionar Nova Espécie
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar por nome popular ou científico..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>

        {/* Table */}
        <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
          <CardContent className="p-0">
            <div className="flex items-center gap-2 px-6 py-4 border-b border-border dark:border-white/10">
              <Sprout className="w-5 h-5 text-[#016630]" />
              <h3 className="text-base font-semibold text-foreground">
                Espécies Cadastradas ({filtered.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 dark:bg-white/5 hover:bg-muted/30">
                    <TableHead>Nome Popular</TableHead>
                    <TableHead>Espécie (Nome Científico)</TableHead>
                    <TableHead>Família</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
                  ) : filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Nenhuma espécie encontrada</TableCell></TableRow>
                  ) : filtered.map((esp) => (
                    <TableRow key={esp.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                      <TableCell className="font-medium text-foreground">{esp.nomePopular}</TableCell>
                      <TableCell className="text-muted-foreground">{esp.nomeCientifico}</TableCell>
                      <TableCell className="text-muted-foreground">{esp.familiaBotanica}</TableCell>
                      <TableCell>
                        <Badge className={esp.status === "Ativa" ? "bg-[#DBFCE7] text-[#016630] hover:bg-[#DBFCE7]" : "bg-[#FFE2E2] text-[#E7000B] hover:bg-[#FFE2E2]"}>
                          {esp.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => handleView(esp)} className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"><Eye className="w-4 h-4" /></button>
                          <button onClick={() => handleEdit(esp)} className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => handleDeleteClick(esp)} className="p-2 rounded-md text-muted-foreground hover:text-[#E7000B] hover:bg-muted/50 transition-colors"><Trash2 className="w-4 h-4" /></button>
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

      {/* Floating Bug Button */}
      <button onClick={() => setBugOpen(true)} className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white shadow-lg flex items-center justify-center hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110 z-40">
        <AlertTriangle className="w-6 h-6" />
      </button>

      {/* Modals */}
      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
      <NovaEspecieModal open={novaOpen} onOpenChange={setNovaOpen} />
      <EditEspecieModal open={editOpen} onOpenChange={setEditOpen} especie={selectedEspecie} onSave={() => {}} />
      <DetalhesEspecieModal open={detalhesOpen} onOpenChange={setDetalhesOpen} especie={selectedEspecie} />
      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Excluir Espécie"
        description={`Tem certeza que deseja excluir a espécie "${selectedEspecie?.nomePopular}"? Esta ação não pode ser desfeita.`}
        showWarningIcon
        onConfirm={handleConfirmDelete}
      />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </div>
  );
}
