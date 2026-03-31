import { useState } from "react";
import { MobileHeader } from "@/components/app/MobileHeader";
import { ColetaDrawer } from "@/components/app/coleta/ColetaDrawer";
import { ColetaDetalhesDrawer } from "@/components/app/coleta/ColetaDetalhesDrawer";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import type { ColetaData } from "@/components/coleta/DetalhesColetaModal";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Search, Eye, Pencil, Trash2, Plus, Calendar } from "lucide-react";

const statusStyles: Record<string, string> = {
  Pendente: "bg-[#FEF9C2] text-[#1A1A1A] hover:bg-[#FEF9C2]",
  Concluída: "bg-[#DBFCE7] text-[#016630] hover:bg-[#DBFCE7]",
  "Em Análise": "bg-[#DBEAFE] text-[#193CB8] hover:bg-[#DBEAFE]",
};

const mockColetas: ColetaData[] = [
  { id: 1, nomePopular: "Ipê-amarelo", nomeCientifico: "Handroanthus chrysotrichus", dataColeta: "01/02/2000", peso: "1.7 kg", tipoColeta: "Coleta Manual", origem: "Fazenda Santa Rita", coletor: "Não informado", status: "Pendente" },
  { id: 2, nomePopular: "Ipê-amarelo", nomeCientifico: "Handroanthus chrysotrichus", dataColeta: "15/12/2024", peso: "2.5 kg", tipoColeta: "Coleta Manual", origem: "Fazenda Santa Rita - Matriz 001", coletor: "João Silva", status: "Concluída" },
  { id: 3, nomePopular: "Pau-brasil", nomeCientifico: "Paubrasilia echinata", dataColeta: "10/12/2024", peso: "1.8 kg", tipoColeta: "Coleta com Rede", origem: "Fazenda Boa Vista - Matriz 003", coletor: "Maria Santos", status: "Concluída" },
  { id: 4, nomePopular: "Jatobá", nomeCientifico: "Hymenaea courbaril", dataColeta: "08/12/2024", peso: "4.2 kg", tipoColeta: "Coleta Manual", origem: "Sítio Verde - Matriz 005", coletor: "Pedro Costa", status: "Em Análise" },
  { id: 5, nomePopular: "Cedro", nomeCientifico: "Cedrela fissilis", dataColeta: "05/12/2024", peso: "3.1 kg", tipoColeta: "Coleta Manual", origem: "Reserva Alto da Serra", coletor: "Ana Lima", status: "Concluída" },
  { id: 6, nomePopular: "Araucária", nomeCientifico: "Araucaria angustifolia", dataColeta: "01/12/2024", peso: "5.0 kg", tipoColeta: "Coleta Mecanizada", origem: "Fazenda Santa Rita - Matriz 002", coletor: "Carlos Oliveira", status: "Concluída" },
];

export default function AppColetaColetas() {
  const [coletas, setColetas] = useState(mockColetas);
  const [search, setSearch] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detalhesOpen, setDetalhesOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<ColetaData | null>(null);
  const [editMode, setEditMode] = useState(false);

  const filtered = coletas.filter(
    (c) =>
      c.nomePopular.toLowerCase().includes(search.toLowerCase()) ||
      c.origem.toLowerCase().includes(search.toLowerCase()) ||
      c.coletor.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setSelected(null); setEditMode(false); setDrawerOpen(true); };
  const openEdit = (c: ColetaData) => { setSelected(c); setEditMode(true); setDrawerOpen(true); };
  const openView = (c: ColetaData) => { setSelected(c); setDetalhesOpen(true); };
  const openDelete = (c: ColetaData) => { setSelected(c); setDeleteOpen(true); };

  const handleSave = (data: ColetaData) => {
    if (editMode) {
      setColetas((prev) => prev.map((c) => (c.id === data.id ? data : c)));
    } else {
      setColetas((prev) => [...prev, data]);
    }
  };

  const handleConfirmDelete = () => {
    if (selected) setColetas((prev) => prev.filter((c) => c.id !== selected.id));
    setDeleteOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-[#121212]">
      <MobileHeader title="Coletas" />

      {/* Search */}
      <div className="px-4 pt-4 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por espécie, origem ou coletor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-12 bg-card dark:bg-[#1E2621] border-border dark:border-white/10"
          />
        </div>
      </div>

      {/* Count */}
      <div className="px-4 pb-2 flex items-center gap-2">
        <Calendar className="w-4 h-4 text-[#016630]" />
        <span className="text-sm text-muted-foreground font-medium">
          {filtered.length} coleta{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Cards List */}
      <div className="flex-1 overflow-y-auto px-4 pb-24 space-y-3">
        {filtered.map((c) => (
          <Card
            key={c.id}
            className="p-4 bg-card dark:bg-[#1E2621] border-border dark:border-white/10 transition-all duration-300 hover:shadow-md active:scale-[0.98]"
          >
            {/* Header row */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-foreground truncate">
                  {c.nomePopular}
                </h3>
                <p className="text-xs text-muted-foreground italic truncate mt-0.5">
                  {c.nomeCientifico}
                </p>
              </div>
              <Badge className={statusStyles[c.status] + " shrink-0"}>
                {c.status}
              </Badge>
            </div>

            {/* Info chips */}
            <div className="flex flex-wrap gap-2 mt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" /> {c.dataColeta}
              </span>
              <span>•</span>
              <span>{c.peso}</span>
              <span>•</span>
              <span>{c.tipoColeta}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 truncate">
              {c.origem} — {c.coletor}
            </p>

            {/* Actions */}
            <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border dark:border-white/10">
              <button
                onClick={() => openView(c)}
                className="flex-1 flex items-center justify-center gap-1.5 p-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 dark:hover:bg-white/5 transition-colors text-xs font-medium"
              >
                <Eye className="w-4 h-4" />
                Ver
              </button>
              <button
                onClick={() => openEdit(c)}
                className="flex-1 flex items-center justify-center gap-1.5 p-3 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 dark:hover:bg-white/5 transition-colors text-xs font-medium"
              >
                <Pencil className="w-4 h-4" />
                Editar
              </button>
              <button
                onClick={() => openDelete(c)}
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
            <Calendar className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">Nenhuma coleta encontrada</p>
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
      <ColetaDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        coleta={editMode ? selected : null}
        onSave={handleSave}
      />
      <ColetaDetalhesDrawer
        open={detalhesOpen}
        onOpenChange={setDetalhesOpen}
        coleta={selected}
      />
      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Excluir Coleta"
        description={`Tem certeza que deseja excluir a coleta de "${selected?.nomePopular}" realizada em ${selected?.dataColeta}? Esta ação não pode ser desfeita.`}
        showWarningIcon
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
