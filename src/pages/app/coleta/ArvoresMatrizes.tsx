import { useState } from "react";
import { MobileHeader } from "@/components/app/MobileHeader";
import { MatrizDrawer } from "@/components/app/coleta/MatrizDrawer";
import { MatrizDetalhesDrawer } from "@/components/app/coleta/MatrizDetalhesDrawer";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import type { MatrizData } from "@/components/coleta/DetalhesMatrizModal";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Search, Eye, Pencil, Trash2, Plus, TreeDeciduous, MapPin } from "lucide-react";

const fenologiaBadge = (etapa: string) => {
  const map: Record<string, string> = {
    Florescendo: "bg-[#DBFCE7] text-[#016630]",
    Frutificando: "bg-[#FEF9C2] text-[#92400E]",
    Coletada: "bg-[#DBEAFE] text-[#193CB8]",
    Vegetativo: "bg-[#F3E8FF] text-[#6E11B0]",
  };
  return map[etapa] || "bg-[#F3F4F6] text-[#777777]";
};

const mockMatrizes: MatrizData[] = [
  { id: 1, dataRegistro: "15/01/2024", nomePopular: "Ipê-amarelo", genero: "Handroanthus", especie: "chrysotrichus", local: "Fazenda Santa Rita – Talhão A", etapaFenologia: "Florescendo", numIdentificacao: "MAT-001" },
  { id: 2, dataRegistro: "20/01/2024", nomePopular: "Pau-brasil", genero: "Paubrasilia", especie: "echinata", local: "Sítio Boa Vista – Área de Conservação", etapaFenologia: "Frutificando", numIdentificacao: "MAT-002" },
  { id: 3, dataRegistro: "25/01/2024", nomePopular: "Jatobá", genero: "Hymenaea", especie: "courbaril", local: "Fazenda São José – Corredor Ecológico", etapaFenologia: "Coletada", numIdentificacao: "MAT-003" },
  { id: 4, dataRegistro: "05/02/2024", nomePopular: "Cedro", genero: "Cedrela", especie: "fissilis", local: "Chácara Verde – Mata Nativa", etapaFenologia: "Vegetativo", numIdentificacao: "MAT-004" },
  { id: 5, dataRegistro: "10/02/2024", nomePopular: "Araucária", genero: "Araucaria", especie: "angustifolia", local: "Fazenda Alto da Serra – Fragmento Florestal", etapaFenologia: "Florescendo", numIdentificacao: "MAT-005" },
  { id: 6, dataRegistro: "15/02/2024", nomePopular: "Peroba-rosa", genero: "Aspidosperma", especie: "polyneuron", local: "Sítio Recanto – Borda de Mata", etapaFenologia: "Vegetativo", numIdentificacao: "MAT-006" },
  { id: 7, dataRegistro: "20/02/2024", nomePopular: "Jacarandá", genero: "Dalbergia", especie: "nigra", local: "Fazenda Primavera – APP", etapaFenologia: "Frutificando", numIdentificacao: "MAT-007" },
];

export default function AppColetaArvoresMatrizes() {
  const [matrizes, setMatrizes] = useState(mockMatrizes);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detalhesOpen, setDetalhesOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<MatrizData | null>(null);
  const [editMode, setEditMode] = useState(false);

  const filtered = matrizes.filter(
    (m) =>
      m.nomePopular.toLowerCase().includes(search.toLowerCase()) ||
      m.genero.toLowerCase().includes(search.toLowerCase()) ||
      m.especie.toLowerCase().includes(search.toLowerCase()) ||
      m.local.toLowerCase().includes(search.toLowerCase()) ||
      m.numIdentificacao.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setSelected(null); setEditMode(false); setDrawerOpen(true); };
  const openEdit = (m: MatrizData) => { setSelected(m); setEditMode(true); setDrawerOpen(true); };
  const openView = (m: MatrizData) => { setSelected(m); setDetalhesOpen(true); };
  const openDelete = (m: MatrizData) => { setSelected(m); setDeleteOpen(true); };

  const handleSave = (data: MatrizData) => {
    if (editMode) {
      setMatrizes((prev) => prev.map((m) => (m.id === data.id ? data : m)));
    } else {
      setMatrizes((prev) => [...prev, data]);
    }
  };

  const handleConfirmDelete = () => {
    if (selected) setMatrizes((prev) => prev.filter((m) => m.id !== selected.id));
    setDeleteOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-[#121212]">
      <MobileHeader title="Árvores Matrizes" />

      {/* Search */}
      <div className="px-4 pt-4 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome, gênero, local ou ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-12 bg-card dark:bg-[#1E2621] border-border dark:border-white/10"
          />
        </div>
      </div>

      {/* Count */}
      <div className="px-4 pb-2 flex items-center gap-2">
        <TreeDeciduous className="w-4 h-4 text-[#016630]" />
        <span className="text-sm text-muted-foreground font-medium">
          {filtered.length} matriz{filtered.length !== 1 ? "es" : ""}
        </span>
      </div>

      {/* Cards list */}
      <div className="flex-1 overflow-y-auto px-4 pb-24 space-y-3">
        {filtered.map((m) => (
          <Card
            key={m.id}
            className="p-4 bg-card dark:bg-[#1E2621] border-border dark:border-white/10 transition-all duration-300 hover:shadow-md active:scale-[0.98]"
          >
            {/* Header row */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground truncate">{m.nomePopular}</h3>
                  <span className="text-xs text-muted-foreground font-mono shrink-0">{m.numIdentificacao}</span>
                </div>
                <p className="text-xs text-muted-foreground italic truncate mt-0.5">
                  {m.genero} {m.especie}
                </p>
              </div>
              <Badge className={`${fenologiaBadge(m.etapaFenologia)} hover:opacity-90 shrink-0`}>
                {m.etapaFenologia}
              </Badge>
            </div>

            {/* Location */}
            <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
              <MapPin className="w-3 h-3 text-[#016630] shrink-0" />
              <span className="truncate">{m.local}</span>
            </div>

            {/* Date */}
            <p className="text-xs text-muted-foreground mt-1 pl-[18px]">{m.dataRegistro}</p>

            {/* Actions */}
            <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border dark:border-white/10">
              <button
                onClick={() => openView(m)}
                className="flex-1 flex items-center justify-center gap-1.5 p-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 dark:hover:bg-white/5 transition-colors text-xs font-medium"
              >
                <Eye className="w-4 h-4" /> Ver
              </button>
              <button
                onClick={() => openEdit(m)}
                className="flex-1 flex items-center justify-center gap-1.5 p-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 dark:hover:bg-white/5 transition-colors text-xs font-medium"
              >
                <Pencil className="w-4 h-4" /> Editar
              </button>
              <button
                onClick={() => openDelete(m)}
                className="flex-1 flex items-center justify-center gap-1.5 p-3 rounded-lg text-muted-foreground hover:text-[#E7000B] hover:bg-muted/50 dark:hover:bg-white/5 transition-colors text-xs font-medium"
              >
                <Trash2 className="w-4 h-4" /> Excluir
              </button>
            </div>
          </Card>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <TreeDeciduous className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">Nenhuma matriz encontrada</p>
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={openAdd}
        className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-[#0F3D26] text-white shadow-lg flex items-center justify-center hover:bg-[#0F3D26]/90 transition-all duration-300 hover:scale-110 z-40 active:scale-95"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Drawers & Dialogs */}
      <MatrizDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        matriz={editMode ? selected : null}
        onSave={handleSave}
      />
      <MatrizDetalhesDrawer
        open={detalhesOpen}
        onOpenChange={setDetalhesOpen}
        matriz={selected}
      />
      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Excluir Matriz"
        description={`Tem certeza que deseja excluir a matriz "${selected?.numIdentificacao}" (${selected?.nomePopular})? Esta ação não pode ser desfeita.`}
        showWarningIcon
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
