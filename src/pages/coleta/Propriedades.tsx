import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ColetaTopbar } from "@/components/coleta/ColetaTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { EditPropriedadeModal } from "@/components/restauracao/EditPropriedadeModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Search, Plus, Eye, Pencil, Trash2, Filter, MapPin, AlertTriangle } from "lucide-react";
import { usePropriedades, useDeletePropriedade } from "@/hooks/useColetaData";

export default function ColetaPropriedades() {
  const navigate = useNavigate();
  const [busca, setBusca] = useState("");
  const [dicasOpen, setDicasOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProp, setEditingProp] = useState<any>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingProp, setDeletingProp] = useState<any>(null);

  const { data: propriedades = [], isLoading } = usePropriedades();
  const deleteProp = useDeletePropriedade();

  const filtered = propriedades.filter(
    (p) =>
      p.nome.toLowerCase().includes(busca.toLowerCase()) ||
      (p.proprietarios || "").toLowerCase().includes(busca.toLowerCase())
  );

  const handleDelete = () => {
    if (deletingProp) {
      deleteProp.mutate(deletingProp.id);
      setDeleteOpen(false);
      setDeletingProp(null);
    }
  };

  return (
    <>
      <ColetaTopbar onDicasClick={() => setDicasOpen(true)} />
      <div className="flex-1 p-6 lg:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Áreas de Coleta</h1>
            <p className="text-muted-foreground text-sm">Gestão das áreas de coleta de sementes</p>
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
              <span>Início</span><span>{">"}</span><span>Áreas de Coleta</span>
            </div>
          </div>
          <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]" onClick={() => { setEditingProp(null); setModalOpen(true); }}>
            <Plus className="w-4 h-4 mr-1" />
            Adicionar Área de Coleta
          </Button>
        </div>

        {/* Table Card */}
        <div className="bg-card border border-border rounded-xl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#016630]" />
              <span className="font-semibold text-card-foreground">Áreas de Coleta ({filtered.length})</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative w-64 hidden sm:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Buscar áreas de coleta..." value={busca} onChange={(e) => setBusca(e.target.value)} className="pl-9" />
              </div>
              <Button variant="outline" size="sm" className="gap-1.5"><Filter className="w-4 h-4" />Filtros</Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                 <TableRow className="bg-muted/50 dark:bg-white/5">
                  <TableHead>Nome da Área</TableHead>
                  <TableHead>Município</TableHead>
                  <TableHead>Extensão (ha)</TableHead>
                  <TableHead className="text-center">Matrizes</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                 <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Nenhuma área de coleta encontrada</TableCell></TableRow>
                ) : filtered.map((prop) => (
                  <TableRow key={prop.id} className="hover:bg-muted/30 dark:hover:bg-white/5 transition-colors">
                    <TableCell>
                      <div>
                        <p className="font-medium text-card-foreground">{prop.nome}</p>
                        <p className="text-xs text-muted-foreground">{prop.municipio} - {prop.estado}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-card-foreground">{prop.municipio || "—"}</TableCell>
                    <TableCell className="text-card-foreground">{prop.area_total ? `${prop.area_total}` : "—"}</TableCell>
                    <TableCell className="text-center text-card-foreground">—</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => navigate(`/coleta/propriedades/${prop.id}`)} className="p-2 rounded-lg hover:bg-muted dark:hover:bg-white/10 transition-colors"><Eye className="w-4 h-4 text-muted-foreground" /></button>
                        <button onClick={() => { setEditingProp(prop); setModalOpen(true); }} className="p-2 rounded-lg hover:bg-muted dark:hover:bg-white/10 transition-colors"><Pencil className="w-4 h-4 text-muted-foreground" /></button>
                        <button onClick={() => { setDeletingProp(prop); setDeleteOpen(true); }} className="p-2 rounded-lg hover:bg-muted dark:hover:bg-white/10 transition-colors"><Trash2 className="w-4 h-4 text-[#E7000B]" /></button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <EditPropriedadeModal open={modalOpen} onOpenChange={setModalOpen} propriedade={editingProp} />
      <ConfirmDeleteDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Excluir Área de Coleta" description={`Tem certeza que deseja excluir "${deletingProp?.nome}"? Esta ação não pode ser desfeita.`} warningMessage="Todas as matrizes associadas serão removidas." showWarningIcon onConfirm={handleDelete} />
      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
      <button onClick={() => setBugOpen(true)} className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-[#E7000B] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform"><AlertTriangle className="w-5 h-5" /></button>
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </>
  );
}
