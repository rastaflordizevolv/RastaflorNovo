import { useState } from "react";
import { ColetaTopbar } from "@/components/coleta/ColetaTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { NovaColetaModal, type ColetaFormData } from "@/components/coleta/NovaColetaModal";
import { DetalhesColetaModal, type ColetaData } from "@/components/coleta/DetalhesColetaModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Plus, Search, Eye, Pencil, Trash2, Calendar, AlertTriangle } from "lucide-react";
import { useColetas, useDeleteColeta } from "@/hooks/useColetaData";
import { format } from "date-fns";

const statusStyles: Record<string, string> = {
  Pendente: "bg-[#FEF9C2] text-[#1A1A1A] hover:bg-[#FEF9C2]",
  Concluída: "bg-[#DBFCE7] text-[#016630] hover:bg-[#DBFCE7]",
  "Em Análise": "bg-[#DBEAFE] text-[#193CB8] hover:bg-[#DBEAFE]",
};

export default function Coletas() {
  const [dicasOpen, setDicasOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const [novaOpen, setNovaOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [detalhesOpen, setDetalhesOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<ColetaData | null>(null);
  const [selectedDbId, setSelectedDbId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const { data: coletasRaw = [], isLoading } = useColetas();
  const deleteColeta = useDeleteColeta();

  const coletas: (ColetaData & { dbId: string })[] = coletasRaw.map((c) => {
    const esp = (c as any).especies;
    const matriz = (c as any).arvores_matrizes;
    const prop = (c as any).propriedades;
    const coletor = (c as any).coletor;

    let origem = "—";
    if (matriz?.num_identificacao) origem = `Matriz ${matriz.num_identificacao}`;
    if (prop?.nome) origem = prop.nome;

    return {
      dbId: c.id,
      id: c.id as any,
      nomePopular: esp?.nome_popular || "—",
      nomeCientifico: esp?.nome_cientifico || "—",
      dataColeta: format(new Date(c.data_coleta), "dd/MM/yyyy"),
      peso: `${c.peso_kg} kg`,
      tipoColeta: c.tipo_coleta || "—",
      origem,
      coletor: coletor?.nome || "Não informado",
      status: (c.status || "Pendente") as "Pendente" | "Concluída" | "Em Análise",
    };
  });

  const filtered = coletas.filter(
    (c) =>
      c.nomePopular.toLowerCase().includes(search.toLowerCase()) ||
      c.origem.toLowerCase().includes(search.toLowerCase()) ||
      c.coletor.toLowerCase().includes(search.toLowerCase())
  );

  const handleView = (c: ColetaData & { dbId: string }) => { setSelected(c); setDetalhesOpen(true); };
  const handleEdit = (c: ColetaData & { dbId: string }) => { setSelected(c); setEditOpen(true); };
  const handleDeleteClick = (c: ColetaData & { dbId: string }) => { setSelected(c); setSelectedDbId(c.dbId); setDeleteOpen(true); };
  const handleConfirmDelete = () => {
    if (selectedDbId) deleteColeta.mutate(selectedDbId);
    setDeleteOpen(false);
  };

  return (
    <div className="flex flex-col h-full">
      <ColetaTopbar onDicasClick={() => setDicasOpen(true)} />

      <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Coletas</h1>
          <p className="text-sm text-muted-foreground">Gerencie as coletas</p>
          <p className="text-xs text-muted-foreground mt-1">Início &gt; Coletas</p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Gestão de Coletas</h2>
            <p className="text-sm text-muted-foreground">Registro e acompanhamento de coletas de sementes</p>
          </div>
          <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]" onClick={() => setNovaOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />Registrar Nova Coleta
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Buscar por espécie, origem ou coletor..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
        </div>

        <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
          <CardContent className="p-0">
            <div className="flex items-center gap-2 px-6 py-4 border-b border-border dark:border-white/10">
              <Calendar className="w-5 h-5 text-[#016630]" />
              <h3 className="text-base font-semibold text-foreground">Coletas Registradas ({filtered.length})</h3>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 dark:bg-white/5 hover:bg-muted/30">
                    <TableHead>Espécie</TableHead>
                    <TableHead>Data da Coleta</TableHead>
                    <TableHead>Peso</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Origem</TableHead>
                    <TableHead>Coletor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
                  ) : filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Nenhuma coleta encontrada</TableCell></TableRow>
                  ) : filtered.map((c) => (
                    <TableRow key={c.dbId} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                      <TableCell>
                        <div>
                          <p className="font-medium text-foreground">{c.nomePopular}</p>
                          <p className="text-xs text-muted-foreground">{c.nomeCientifico}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{c.dataColeta}</TableCell>
                      <TableCell className="text-muted-foreground">{c.peso}</TableCell>
                      <TableCell className="text-muted-foreground">{c.tipoColeta}</TableCell>
                      <TableCell className="text-muted-foreground">{c.origem}</TableCell>
                      <TableCell className="text-muted-foreground">{c.coletor}</TableCell>
                      <TableCell><Badge className={statusStyles[c.status] || ""}>{c.status}</Badge></TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => handleView(c)} className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"><Eye className="w-4 h-4" /></button>
                          <button onClick={() => handleEdit(c)} className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"><Pencil className="w-4 h-4" /></button>
                          <button onClick={() => handleDeleteClick(c)} className="p-2 rounded-md text-muted-foreground hover:text-[#E7000B] hover:bg-muted/50 transition-colors"><Trash2 className="w-4 h-4" /></button>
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
      <NovaColetaModal open={novaOpen} onOpenChange={setNovaOpen} />
      <NovaColetaModal open={editOpen} onOpenChange={setEditOpen} title="Editar Coleta" />
      <DetalhesColetaModal open={detalhesOpen} onOpenChange={setDetalhesOpen} coleta={selected} />
      <ConfirmDeleteDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Excluir Coleta" description={`Tem certeza que deseja excluir a coleta de "${selected?.nomePopular}" realizada em ${selected?.dataColeta}? Esta ação não pode ser desfeita.`} showWarningIcon onConfirm={handleConfirmDelete} />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </div>
  );
}
