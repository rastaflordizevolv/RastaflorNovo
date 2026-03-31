import { useState } from "react";
import { ColetaTopbar } from "@/components/coleta/ColetaTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { CriarRotuloModal, type RotuloFormData } from "@/components/coleta/CriarRotuloModal";
import { VisualizarRotuloModal, type RotuloData } from "@/components/coleta/VisualizarRotuloModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Plus, Eye, Pencil, Copy, Trash2, Printer, Tag, Filter, AlertTriangle, ArrowLeft, Download, Sprout,
} from "lucide-react";
import { useRotulos, useCreateRotulo, useDeleteRotulo } from "@/hooks/useColetaData";

export default function Rotulos() {
  const [dicasOpen, setDicasOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const [criarOpen, setCriarOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<RotuloData | null>(null);
  const [selectedDbId, setSelectedDbId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  const { data: rotulosRaw = [], isLoading } = useRotulos();
  const createRotulo = useCreateRotulo();
  const deleteRotulo = useDeleteRotulo();

  const rotulos: (RotuloData & { dbId: string })[] = rotulosRaw.map((r) => {
    const coleta = (r as any).coletas;
    const esp = coleta?.especies;
    return {
      dbId: r.id,
      id: r.id as any,
      nomePopular: esp?.nome_popular || "—",
      loteSementes: r.lote_sementes,
      nomeCientifico: esp?.nome_cientifico || "—",
      porcentagemGerminacao: r.porcentagem_germinacao ? String(r.porcentagem_germinacao) : "",
      pesoEmbalagem: r.peso_embalagem_kg ? String(r.peso_embalagem_kg) : "",
      validadeGerminacao: r.validade_germinacao || "",
      renasem: r.renasem || "",
      municipioColeta: r.municipio_coleta || "",
      cnpjProdutor: r.cnpj_produtor || "",
      destino: r.destino || "",
      nomeComprador: r.nome_comprador || "",
      dataColeta: coleta?.data_coleta ? new Date(coleta.data_coleta).toLocaleDateString("pt-BR") : "",
    };
  });

  const allSelected = selectedIds.length === rotulos.length && rotulos.length > 0;
  const toggleAll = () => { setSelectedIds(allSelected ? [] : rotulos.map((r) => r.dbId)); };
  const toggleOne = (id: string) => { setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id])); };

  const handleView = (r: RotuloData & { dbId: string }) => { setSelected(r); setViewOpen(true); };
  const handleEdit = (r: RotuloData & { dbId: string }) => { setSelected(r); setEditOpen(true); };
  const handleDuplicate = (r: RotuloData & { dbId: string }) => {
    createRotulo.mutate({ lote_sementes: `${r.loteSementes}-cópia`, coleta_id: undefined, peso_embalagem_kg: r.pesoEmbalagem ? Number(r.pesoEmbalagem) : undefined, nome_comprador: r.nomeComprador, municipio_coleta: r.municipioColeta });
  };
  const handleDeleteClick = (r: RotuloData & { dbId: string }) => { setSelected(r); setSelectedDbId(r.dbId); setDeleteOpen(true); };
  const handleConfirmDelete = () => {
    if (selectedDbId) deleteRotulo.mutate(selectedDbId);
    setSelectedIds((prev) => prev.filter((id) => id !== selectedDbId));
    setDeleteOpen(false);
  };

  const selectedRotulos = rotulos.filter((r) => selectedIds.includes(r.dbId));

  // Print preview view
  if (showPreview) {
    return (
      <div className="flex flex-col h-full">
        <ColetaTopbar onDicasClick={() => setDicasOpen(true)} />
        <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Rótulos</h1>
            <p className="text-sm text-muted-foreground">Gerencie os rótulos</p>
            <p className="text-xs text-muted-foreground mt-1">Início &gt; Rótulos</p>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" onClick={() => setShowPreview(false)} className="gap-1.5 text-muted-foreground hover:text-foreground -ml-4 sm:ml-0"><ArrowLeft className="w-4 h-4" /><span className="hidden sm:inline">Voltar</span></Button>
              <span className="text-lg font-semibold text-foreground">Pré-visualização de Etiquetas</span>
            </div>
            <Button className="w-full sm:w-auto bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]" onClick={() => window.print()}><Download className="w-4 h-4 mr-1" />Baixar PDF / Imprimir</Button>
          </div>

          <div data-print-area className="bg-muted/30 dark:bg-[#1E2621] rounded-xl p-4 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {selectedRotulos.map((r) => (
                <div key={r.dbId} className="border-2 border-dashed border-border dark:border-white/20 rounded-lg p-5 bg-card dark:bg-[#1E2621]">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-border dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#0F3D26] flex items-center justify-center"><Sprout className="w-4 h-4 text-white" /></div>
                      <div><p className="text-sm font-bold text-foreground">RastaFlor</p><p className="text-xs text-muted-foreground">Gestão Ambiental</p></div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div><p className="text-[10px] text-muted-foreground">Nome popular</p><p className="text-sm font-semibold text-foreground">{r.nomePopular}</p></div>
                    <div><p className="text-[10px] text-muted-foreground">Nome científico</p><p className="text-sm font-medium text-foreground">{r.nomeCientifico}</p></div>
                    <div><p className="text-[10px] text-muted-foreground">Lote</p><p className="text-sm font-semibold text-foreground">{r.loteSementes}</p></div>
                    <div><p className="text-[10px] text-muted-foreground">Data da coleta</p><p className="text-sm font-semibold text-foreground">{r.dataColeta || "—"}</p></div>
                    <div><p className="text-[10px] text-muted-foreground">Peso (kg)</p><p className="text-sm font-semibold text-foreground">{r.pesoEmbalagem || "—"}</p></div>
                  </div>
                  <p className="text-[9px] text-muted-foreground text-center mt-4 pt-3 border-t border-border dark:border-white/10">Etiqueta gerada pelo sistema RastaFlor</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <button onClick={() => setBugOpen(true)} className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white shadow-lg flex items-center justify-center hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110 z-40"><AlertTriangle className="w-6 h-6" /></button>
        <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
        <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <ColetaTopbar onDicasClick={() => setDicasOpen(true)} />

      <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Rótulos</h1>
          <p className="text-sm text-muted-foreground">Gerencie os rótulos</p>
          <p className="text-xs text-muted-foreground mt-1">Início &gt; Rótulos</p>
        </div>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#DBFCE7] flex items-center justify-center shrink-0"><Tag className="w-5 h-5 text-[#016630]" /></div>
            <div><h2 className="text-lg font-bold text-foreground">Gestão de Rótulos</h2><p className="text-sm text-muted-foreground">Criação e gerenciamento de rótulos para lotes de sementes</p></div>
          </div>
          <div className="flex flex-col sm:flex-row w-full lg:w-auto gap-3 mt-2 lg:mt-0">
            <Button variant="outline" onClick={() => selectedIds.length > 0 && setShowPreview(true)} className={`w-full sm:w-auto ${selectedIds.length === 0 ? "opacity-50 cursor-not-allowed" : ""}`}><Printer className="w-4 h-4 mr-1" />Imprimir Selecionados ({selectedIds.length})</Button>
            <Button className="w-full sm:w-auto bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]" onClick={() => setCriarOpen(true)}><Plus className="w-4 h-4 mr-1" />Criar Rótulo</Button>
          </div>
        </div>

        <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
          <CardContent className="p-0">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border dark:border-white/10">
              <h3 className="text-base font-semibold text-foreground">Rótulos Cadastrados ({rotulos.length})</h3>
              <Button variant="outline" size="sm" className="gap-1.5"><Filter className="w-4 h-4" />Filtros</Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 dark:bg-white/5 hover:bg-muted/30">
                    <TableHead className="w-12"><Checkbox checked={allSelected} onCheckedChange={toggleAll} /></TableHead>
                    <TableHead>Lote de Sementes</TableHead>
                    <TableHead>Nome Popular</TableHead>
                    <TableHead>Nome do Comprador</TableHead>
                    <TableHead>Nome Científico</TableHead>
                    <TableHead>Data da Coleta</TableHead>
                    <TableHead>Peso na embalagem (kg)</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
                  ) : rotulos.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Nenhum rótulo encontrado</TableCell></TableRow>
                  ) : rotulos.map((r) => (
                    <TableRow key={r.dbId} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                      <TableCell><Checkbox checked={selectedIds.includes(r.dbId)} onCheckedChange={() => toggleOne(r.dbId)} /></TableCell>
                      <TableCell className="font-medium text-foreground">{r.loteSementes}</TableCell>
                      <TableCell className="font-medium text-foreground">{r.nomePopular}</TableCell>
                      <TableCell className="text-muted-foreground">{r.nomeComprador || "—"}</TableCell>
                      <TableCell className="text-muted-foreground italic">{r.nomeCientifico}</TableCell>
                      <TableCell className="text-muted-foreground">{r.dataColeta || "—"}</TableCell>
                      <TableCell className="text-muted-foreground">{r.pesoEmbalagem ? `${r.pesoEmbalagem} kg` : "—"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => handleView(r)} className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"><Eye className="w-4 h-4" /></button>
                          <button onClick={() => handleEdit(r)} className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => handleDuplicate(r)} className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"><Copy className="w-4 h-4" /></button>
                          <button onClick={() => handleDeleteClick(r)} className="p-2 rounded-md text-muted-foreground hover:text-[#E7000B] hover:bg-muted/50 transition-colors"><Trash2 className="w-4 h-4" /></button>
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

      <button onClick={() => setBugOpen(true)} className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white shadow-lg flex items-center justify-center hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110 z-40"><AlertTriangle className="w-6 h-6" /></button>

      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
      <CriarRotuloModal open={criarOpen} onOpenChange={setCriarOpen} />
      <CriarRotuloModal open={editOpen} onOpenChange={setEditOpen} title="Editar Rótulo" />
      <VisualizarRotuloModal open={viewOpen} onOpenChange={setViewOpen} rotulo={selected} />
      <ConfirmDeleteDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Excluir Rótulo" description={`Tem certeza que deseja excluir o rótulo "${selected?.nomePopular}" (${selected?.loteSementes})? Esta ação não pode ser desfeita.`} showWarningIcon onConfirm={handleConfirmDelete} />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </div>
  );
}
