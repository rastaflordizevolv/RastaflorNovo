import { useState } from "react";
import { ColetaTopbar } from "@/components/coleta/ColetaTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { AdicionarMatrizModal } from "@/components/coleta/AdicionarMatrizModal";
import { DetalhesMatrizModal, type MatrizData } from "@/components/coleta/DetalhesMatrizModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Plus, Search, Eye, Pencil, Trash2, AlertTriangle, MapPin } from "lucide-react";
import { useMatrizes, useDeleteMatriz } from "@/hooks/useColetaData";
import { format } from "date-fns";

const fenologiaBadge = (etapa: string) => {
  const map: Record<string, string> = {
    Florescendo: "bg-[#DBFCE7] text-[#016630]",
    Frutificando: "bg-[#FEF9C2] text-[#92400E]",
    Coletada: "bg-[#DBEAFE] text-[#193CB8]",
    Vegetativo: "bg-[#F3E8FF] text-[#6E11B0]",
  };
  return map[etapa] || "bg-[#F3F4F6] text-[#777777]";
};

export default function ArvoresMatrizes() {
  const [dicasOpen, setDicasOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const [novaOpen, setNovaOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [detalhesOpen, setDetalhesOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<MatrizData | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const { data: matrizesRaw = [], isLoading } = useMatrizes();
  const deleteMatriz = useDeleteMatriz();

  const matrizes: (MatrizData & { dbId: string })[] = matrizesRaw.map((m) => ({
    dbId: m.id,
    id: m.id as any,
    dataRegistro: format(new Date(m.data_registro), "dd/MM/yyyy"),
    nomePopular: (m as any).especies?.nome_popular || "—",
    genero: (m as any).especies?.genero || "—",
    especie: (m as any).especies?.nome_cientifico || "—",
    local: (m as any).propriedades?.nome || m.local_texto || "—",
    etapaFenologia: m.etapa_fenologia || "—",
    numIdentificacao: m.num_identificacao,
  }));

  const filtered = matrizes.filter(
    (m) =>
      m.nomePopular.toLowerCase().includes(search.toLowerCase()) ||
      m.genero.toLowerCase().includes(search.toLowerCase()) ||
      m.especie.toLowerCase().includes(search.toLowerCase()) ||
      m.local.toLowerCase().includes(search.toLowerCase()) ||
      m.numIdentificacao.toLowerCase().includes(search.toLowerCase())
  );

  const handleView = (m: MatrizData & { dbId: string }) => { setSelected(m); setDetalhesOpen(true); };
  const handleEdit = (m: MatrizData & { dbId: string }) => { setSelected(m); setEditOpen(true); };
  const handleDeleteClick = (m: MatrizData & { dbId: string }) => { setSelected(m); setSelectedId(m.dbId); setDeleteOpen(true); };
  const handleConfirmDelete = () => {
    if (selectedId) deleteMatriz.mutate(selectedId);
    setDeleteOpen(false);
  };

  return (
    <div className="flex flex-col h-full">
      <ColetaTopbar onDicasClick={() => setDicasOpen(true)} />

      <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Árvores Matrizes</h1>
          <p className="text-sm text-muted-foreground">Gerencie as árvores matrizes</p>
          <p className="text-xs text-muted-foreground mt-1">Início &gt; Árvores Matrizes</p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Buscar por nome, gênero, espécie, local ou ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02] shrink-0" onClick={() => setNovaOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />Nova Matriz
          </Button>
        </div>

        <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 dark:bg-white/5 hover:bg-muted/30">
                    <TableHead>Data de Registro</TableHead>
                    <TableHead>Nome Popular</TableHead>
                    <TableHead>Gênero</TableHead>
                    <TableHead>Espécie</TableHead>
                    <TableHead>Local</TableHead>
                    <TableHead>Etapa da Fenologia</TableHead>
                    <TableHead>Nº de Identificação</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
                  ) : filtered.length === 0 ? (
                    <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Nenhuma matriz encontrada</TableCell></TableRow>
                  ) : filtered.map((m) => (
                    <TableRow key={m.dbId} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                      <TableCell className="text-muted-foreground">{m.dataRegistro}</TableCell>
                      <TableCell className="font-medium text-foreground">{m.nomePopular}</TableCell>
                      <TableCell className="text-muted-foreground">{m.genero}</TableCell>
                      <TableCell className="text-muted-foreground">{m.especie}</TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="flex items-start gap-1"><MapPin className="w-3 h-3 mt-0.5 text-[#016630] shrink-0" /><span>{m.local}</span></div>
                      </TableCell>
                      <TableCell>
                        <Badge className={`${fenologiaBadge(m.etapaFenologia)} hover:opacity-90`}>{m.etapaFenologia}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground font-mono">{m.numIdentificacao}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => handleView(m)} className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"><Eye className="w-4 h-4" /></button>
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
      <AdicionarMatrizModal open={novaOpen} onOpenChange={setNovaOpen} />
      <AdicionarMatrizModal open={editOpen} onOpenChange={setEditOpen} />
      <DetalhesMatrizModal open={detalhesOpen} onOpenChange={setDetalhesOpen} matriz={selected} />
      <ConfirmDeleteDialog open={deleteOpen} onOpenChange={setDeleteOpen} title="Excluir Matriz" description={`Tem certeza que deseja excluir a matriz "${selected?.numIdentificacao}" (${selected?.nomePopular})? Esta ação não pode ser desfeita.`} showWarningIcon onConfirm={handleConfirmDelete} />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </div>
  );
}
