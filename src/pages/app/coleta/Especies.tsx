import { useState } from "react";
import { MobileHeader } from "@/components/app/MobileHeader";
import { EspecieDrawer } from "@/components/app/coleta/EspecieDrawer";
import { EspecieDetalhesDrawer } from "@/components/app/coleta/EspecieDetalhesDrawer";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import type { EspecieData } from "@/components/coleta/EditEspecieModal";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Search, Eye, Pencil, Trash2, Plus, Sprout } from "lucide-react";

const mockEspecies: EspecieData[] = [
  { id: 1, nomePopular: "Ipê-amarelo", nomeCientifico: "Handroanthus chrysotrichus", familiaBotanica: "Bignoniaceae", genero: "Handroanthus", biomaOrigem: "mata_atlantica", categoriaSucessional: "secundaria_tardia", statusConservacao: "lc", observacoes: "", status: "Ativa" },
  { id: 2, nomePopular: "Pau-brasil", nomeCientifico: "Paubrasilia echinata", familiaBotanica: "Fabaceae", genero: "Paubrasilia", biomaOrigem: "mata_atlantica", categoriaSucessional: "climax", statusConservacao: "en", observacoes: "", status: "Ativa" },
  { id: 3, nomePopular: "Jatobá", nomeCientifico: "Hymenaea courbaril", familiaBotanica: "Fabaceae", genero: "Hymenaea", biomaOrigem: "cerrado", categoriaSucessional: "secundaria_tardia", statusConservacao: "lc", observacoes: "", status: "Ativa" },
  { id: 4, nomePopular: "Cedro", nomeCientifico: "Cedrela fissilis", familiaBotanica: "Meliaceae", genero: "Cedrela", biomaOrigem: "mata_atlantica", categoriaSucessional: "secundaria_inicial", statusConservacao: "vu", observacoes: "", status: "Ativa" },
  { id: 5, nomePopular: "Araucária", nomeCientifico: "Araucaria angustifolia", familiaBotanica: "Araucariaceae", genero: "Araucaria", biomaOrigem: "mata_atlantica", categoriaSucessional: "climax", statusConservacao: "cr", observacoes: "", status: "Ativa" },
  { id: 6, nomePopular: "Peroba-rosa", nomeCientifico: "Aspidosperma polyneuron", familiaBotanica: "Apocynaceae", genero: "Aspidosperma", biomaOrigem: "mata_atlantica", categoriaSucessional: "secundaria_tardia", statusConservacao: "en", observacoes: "", status: "Ativa" },
  { id: 7, nomePopular: "Aroeira-pimenteira", nomeCientifico: "Schinus terebinthifolia", familiaBotanica: "Anacardiaceae", genero: "Schinus", biomaOrigem: "mata_atlantica", categoriaSucessional: "pioneira", statusConservacao: "lc", observacoes: "", status: "Ativa" },
  { id: 8, nomePopular: "Jequitibá-rosa", nomeCientifico: "Cariniana legalis", familiaBotanica: "Lecythidaceae", genero: "Cariniana", biomaOrigem: "mata_atlantica", categoriaSucessional: "climax", statusConservacao: "vu", observacoes: "", status: "Ativa" },
];

export default function AppColetaEspecies() {
  const [especies, setEspecies] = useState(mockEspecies);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detalhesOpen, setDetalhesOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<EspecieData | null>(null);
  const [editMode, setEditMode] = useState(false);

  const filtered = especies.filter(
    (e) =>
      e.nomePopular.toLowerCase().includes(search.toLowerCase()) ||
      e.nomeCientifico.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setSelected(null);
    setEditMode(false);
    setDrawerOpen(true);
  };

  const openEdit = (esp: EspecieData) => {
    setSelected(esp);
    setEditMode(true);
    setDrawerOpen(true);
  };

  const openView = (esp: EspecieData) => {
    setSelected(esp);
    setDetalhesOpen(true);
  };

  const openDelete = (esp: EspecieData) => {
    setSelected(esp);
    setDeleteOpen(true);
  };

  const handleSave = (data: EspecieData) => {
    if (editMode) {
      setEspecies((prev) => prev.map((e) => (e.id === data.id ? data : e)));
    } else {
      setEspecies((prev) => [...prev, data]);
    }
  };

  const handleConfirmDelete = () => {
    if (selected) {
      setEspecies((prev) => prev.filter((e) => e.id !== selected.id));
    }
    setDeleteOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-[#121212]">
      <MobileHeader title="Espécies" />

      {/* Search */}
      <div className="px-4 pt-4 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar espécie..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-12 bg-card dark:bg-[#1E2621] border-border dark:border-white/10"
          />
        </div>
      </div>

      {/* Count */}
      <div className="px-4 pb-2 flex items-center gap-2">
        <Sprout className="w-4 h-4 text-[#016630]" />
        <span className="text-sm text-muted-foreground font-medium">
          {filtered.length} espécie{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Species List */}
      <div className="flex-1 overflow-y-auto px-4 pb-24 space-y-3">
        {filtered.map((esp) => (
          <Card
            key={esp.id}
            className="p-4 bg-card dark:bg-[#1E2621] border-border dark:border-white/10 transition-all duration-300 hover:shadow-md active:scale-[0.98]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-foreground truncate">
                  {esp.nomePopular}
                </h3>
                <p className="text-xs text-muted-foreground italic truncate mt-0.5">
                  {esp.nomeCientifico}
                </p>
              </div>
              <Badge
                className={
                  esp.status === "Ativa"
                    ? "bg-[#DBFCE7] text-[#016630] hover:bg-[#DBFCE7] shrink-0"
                    : "bg-[#FFE2E2] text-[#E7000B] hover:bg-[#FFE2E2] shrink-0"
                }
              >
                {esp.status}
              </Badge>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border dark:border-white/10">
              <button
                onClick={() => openView(esp)}
                className="flex-1 flex items-center justify-center gap-1.5 p-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 dark:hover:bg-white/5 transition-colors text-xs font-medium"
              >
                <Eye className="w-4 h-4" />
                Ver
              </button>
              <button
                onClick={() => openEdit(esp)}
                className="flex-1 flex items-center justify-center gap-1.5 p-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 dark:hover:bg-white/5 transition-colors text-xs font-medium"
              >
                <Pencil className="w-4 h-4" />
                Editar
              </button>
              <button
                onClick={() => openDelete(esp)}
                className="flex-1 flex items-center justify-center gap-1.5 p-3 rounded-lg text-muted-foreground hover:text-[#E7000B] hover:bg-muted/50 dark:hover:bg-white/5 transition-colors text-xs font-medium"
              >
                <Trash2 className="w-4 h-4" />
                Excluir
              </button>
            </div>
          </Card>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Sprout className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">Nenhuma espécie encontrada</p>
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
      <EspecieDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        especie={editMode ? selected : null}
        onSave={handleSave}
      />
      <EspecieDetalhesDrawer
        open={detalhesOpen}
        onOpenChange={setDetalhesOpen}
        especie={selected}
      />
      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Excluir Espécie"
        description={`Tem certeza que deseja excluir a espécie "${selected?.nomePopular}"? Esta ação não pode ser desfeita.`}
        showWarningIcon
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
