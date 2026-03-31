import { useState } from "react";
import { ColetaTopbar } from "@/components/coleta/ColetaTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { NovoMonitoramentoModal, type MonitoramentoData } from "@/components/coleta/NovoMonitoramentoModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Filter, Download, Pencil, Trash2, AlertTriangle, Eye } from "lucide-react";
import { useMonitoramentos, useDeleteMonitoramento } from "@/hooks/useColetaData";
import { format } from "date-fns";

const estagioColors: Record<string, string> = {
  Vegetativo: "bg-[#DBFCE7] text-[#016630]",
  Floração: "bg-[#FEF9C2] text-[#92400E]",
  Frutificação: "bg-[#FEF9C2] text-[#92400E]",
  "Fruto Verde": "bg-[#DBFCE7] text-[#016630]",
  "Fruto Maduro": "bg-[#FFE2E2] text-[#E7000B]",
  Dispersão: "bg-[#F3E8FF] text-[#6E11B0]",
};

export default function Monitoramentos() {
  const [dicasOpen, setDicasOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const [novoOpen, setNovoOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<MonitoramentoData | null>(null);
  const [selectedDbId, setSelectedDbId] = useState<string | null>(null);

  const [showFilters, setShowFilters] = useState(false);
  const [filterProp, setFilterProp] = useState("");
  const [filterResp, setFilterResp] = useState("");
  const [filterDateStart, setFilterDateStart] = useState("");
  const [filterDateEnd, setFilterDateEnd] = useState("");

  const { data: monitRaw = [], isLoading } = useMonitoramentos();
  const deleteMonit = useDeleteMonitoramento();

  const monitoramentos: (MonitoramentoData & { dbId: string })[] = monitRaw.map((m) => {
    const matriz = (m as any).arvores_matrizes;
    const resp = (m as any).responsavel;
    return {
      dbId: m.id,
      id: m.id as any,
      propriedade: matriz?.propriedades?.nome || "—",
      areaPropriedade: "—",
      matrizLocal: matriz?.num_identificacao ? `Matriz ${matriz.num_identificacao}` : "—",
      dataMonitoramento: format(new Date(m.data_monitoramento), "dd/MM/yyyy"),
      responsavel: resp?.nome || "—",
      estagios: m.estagios || [],
      observacoes: m.observacoes || "",
    };
  });

  const filtered = monitoramentos.filter((m) => {
    if (filterProp && !m.propriedade.toLowerCase().includes(filterProp.toLowerCase())) return false;
    if (filterResp && !m.responsavel.toLowerCase().includes(filterResp.toLowerCase())) return false;
    return true;
  });

  const handleEdit = (m: MonitoramentoData & { dbId: string }) => { setSelected(m); setEditOpen(true); };
  const handleDeleteClick = (m: MonitoramentoData & { dbId: string }) => { setSelected(m); setSelectedDbId(m.dbId); setDeleteOpen(true); };
  const handleConfirmDelete = () => {
    if (selectedDbId) deleteMonit.mutate(selectedDbId);
    setDeleteOpen(false);
  };
  const clearFilters = () => { setFilterProp(""); setFilterResp(""); setFilterDateStart(""); setFilterDateEnd(""); };

  return (
    <div className="flex flex-col h-full">
      <ColetaTopbar onDicasClick={() => setDicasOpen(true)} />

      <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Monitoramentos</h1>
          <p className="text-sm text-muted-foreground">Gerencie os monitoramentos</p>
          <p className="text-xs text-muted-foreground mt-1">Início &gt; Monitoramentos</p>
        </div>

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-6 h-6 rounded-full bg-[#DBFCE7] flex items-center justify-center"><Eye className="w-3 h-3 text-[#016630]" /></div>
            <div>
              <h2 className="font-semibold text-foreground text-sm">Monitoramentos Fenológicos</h2>
              <p className="text-xs text-muted-foreground">Acompanhamento do desenvolvimento das matrizes</p>
            </div>
          </div>
          <div className="flex flex-col md:flex-row w-full lg:w-auto gap-2 mt-2 lg:mt-0">
            <Button variant={showFilters ? "default" : "outline"} className={`w-full md:w-auto ${showFilters ? "bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white" : ""}`} onClick={() => setShowFilters(!showFilters)}><Filter className="w-4 h-4 mr-1" />Filtros</Button>
            <Button variant="outline" className="w-full md:w-auto"><Download className="w-4 h-4 mr-1" />Exportar Lista</Button>
            <Button className="w-full md:w-auto bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]" onClick={() => setNovoOpen(true)}><Plus className="w-4 h-4 mr-1" />Novo Monitoramento</Button>
          </div>
        </div>

        {showFilters && (
          <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
            <CardContent className="p-4 space-y-4">
              <h3 className="font-semibold text-foreground">Filtros</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div><Label className="text-muted-foreground text-xs">Propriedade</Label><Input placeholder="Filtrar por propriedade" value={filterProp} onChange={(e) => setFilterProp(e.target.value)} className="mt-1" /></div>
                <div><Label className="text-muted-foreground text-xs">Responsável</Label><Input placeholder="Filtrar por responsável" value={filterResp} onChange={(e) => setFilterResp(e.target.value)} className="mt-1" /></div>
                <div><Label className="text-muted-foreground text-xs">Data Início</Label><Input type="date" value={filterDateStart} onChange={(e) => setFilterDateStart(e.target.value)} className="mt-1" /></div>
                <div><Label className="text-muted-foreground text-xs">Data Fim</Label><Input type="date" value={filterDateEnd} onChange={(e) => setFilterDateEnd(e.target.value)} className="mt-1" /></div>
              </div>
              <Button variant="outline" size="sm" onClick={clearFilters}>Limpar Filtros</Button>
            </CardContent>
          </Card>
        )}

        <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
          <CardContent className="p-0">
            <div className="p-4 pb-2"><h3 className="font-semibold text-foreground">Monitoramentos Registrados ({filtered.length})</h3></div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 dark:bg-white/5 hover:bg-muted/30">
                    <TableHead>Propriedade</TableHead>
                    <TableHead>Matriz ou Local Monitorado</TableHead>
                    <TableHead>Data do Monitoramento</TableHead>
                    <TableHead>Responsável</TableHead>
                    <TableHead>Estágio</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
                  ) : filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Nenhum monitoramento encontrado</TableCell></TableRow>
                  ) : filtered.map((m) => (
                    <TableRow key={m.dbId} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                      <TableCell className="font-medium text-foreground">{m.propriedade}</TableCell>
                      <TableCell className="text-muted-foreground">{m.matrizLocal}</TableCell>
                      <TableCell className="text-muted-foreground">{m.dataMonitoramento}</TableCell>
                      <TableCell className="text-muted-foreground">{m.responsavel}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {m.estagios.map((e) => (
                            <Badge key={e} className={`${estagioColors[e] || "bg-[#F3F4F6] text-[#777777]"} hover:opacity-90 text-xs`}>{e}</Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => handleEdit(m)} className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => handleDeleteClick(m)} className="p-2 rounded-md text-muted-foreground hover:text-[#E7000B] hover:bg-muted/50 transition-colors"><Trash2 className="w-4 h-4" /></button>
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
      <NovoMonitoramentoModal open={novoOpen} onOpenChange={setNovoOpen} />
      <NovoMonitoramentoModal open={editOpen} onOpenChange={setEditOpen} monitoramento={selected} />
      <ConfirmDeleteDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Excluir Monitoramento" description={`Tem certeza que deseja excluir o monitoramento de "${selected?.matrizLocal}" em ${selected?.propriedade}? Esta ação não pode ser desfeita.`} showWarningIcon onConfirm={handleConfirmDelete} />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </div>
  );
}
