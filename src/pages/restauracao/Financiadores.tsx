import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { Search, Plus, Pencil, Trash2, AlertTriangle } from "lucide-react";
import { RestauracaoTopbar } from "@/components/restauracao/RestauracaoTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { FinanciadorModal } from "@/components/restauracao/FinanciadorModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function Financiadores() {
  const queryClient = useQueryClient();
  const empresaId = useEmpresaId();
  const [dicasOpen, setDicasOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editFinanciador, setEditFinanciador] = useState<any>(null);
  const [deleteFinanciador, setDeleteFinanciador] = useState<any>(null);
  const [bugOpen, setBugOpen] = useState(false);

  const { data: financiadores = [], isLoading } = useQuery({
    queryKey: ["financiadores", empresaId, search],
    queryFn: async () => {
      let q = supabase.from("financiadores").select("*").order("created_at", { ascending: false });
      if (search) q = q.or(`nome.ilike.%${search}%,email.ilike.%${search}%,representante.ilike.%${search}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const saveMutation = useMutation({
    mutationFn: async ({ data, id }: { data: any; id?: string }) => {
      if (id) {
        const { error } = await supabase.from("financiadores").update(data).eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("financiadores").insert({ ...data, empresa_id: empresaId });
        if (error) throw error;
      }
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["financiadores"] });
      toast.success(vars.id ? "Financiador atualizado!" : "Financiador criado!");
      setModalOpen(false);
      setEditFinanciador(null);
    },
    onError: () => toast.error("Erro ao salvar."),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("financiadores").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["financiadores"] });
      toast.success("Financiador excluído!");
      setDeleteFinanciador(null);
    },
    onError: () => toast.error("Erro ao excluir."),
  });

  const handleSave = (data: any) => {
    saveMutation.mutate({ data, id: editFinanciador?.id });
  };

  return (
    <>
      <RestauracaoTopbar onDicasClick={() => setDicasOpen(true)} />
      <div className="flex-1 p-6 lg:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Financiadores</h1>
          <p className="text-muted-foreground text-sm">Gerencie o financiamento</p>
          <span className="text-xs text-muted-foreground">Início &gt; Financiamento</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Buscar por nome, e-mail ou representante..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02] self-start sm:self-auto" onClick={() => { setEditFinanciador(null); setModalOpen(true); }}>
            <Plus className="w-4 h-4 mr-1" /> Novo Financiador
          </Button>
        </div>

        <Card className="dark:bg-[#1E2621] dark:border-white/10">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent bg-[#F8F8F8] dark:bg-[#0F3D26]/30">
                    <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Nome</TableHead>
                    <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">CNPJ</TableHead>
                    <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">E-mail</TableHead>
                    <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Criado em</TableHead>
                    <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Financiamentos</TableHead>
                    <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
                  ) : financiadores.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">Nenhum financiador encontrado.</TableCell></TableRow>
                  ) : financiadores.map((f: any) => (
                    <TableRow key={f.id} className="hover:bg-muted/50 dark:hover:bg-white/5 transition-colors">
                      <TableCell>
                        <div>
                          <p className="font-medium text-foreground dark:text-white">{f.nome}</p>
                          {f.representante && <p className="text-xs text-muted-foreground dark:text-white/50">Rep.: {f.representante}</p>}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground dark:text-white/70">{f.cnpj || "—"}</TableCell>
                      <TableCell className="text-muted-foreground dark:text-white/70">{f.email || "—"}</TableCell>
                      <TableCell className="text-muted-foreground dark:text-white/70">{f.created_at ? new Date(f.created_at).toLocaleDateString("pt-BR") : "—"}</TableCell>
                      <TableCell className="font-medium text-foreground dark:text-white">{formatCurrency(f.valor_investido || 0)}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => { setEditFinanciador(f); setModalOpen(true); }}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => setDeleteFinanciador(f)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="px-6 py-3 border-t border-border dark:border-white/10 text-sm text-muted-foreground">
              Mostrando {financiadores.length} financiadores
            </div>
          </CardContent>
        </Card>

        <button className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white flex items-center justify-center shadow-lg hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110 z-40" onClick={() => setBugOpen(true)}>
          <AlertTriangle className="w-6 h-6" />
        </button>
      </div>

      <FinanciadorModal
        open={modalOpen}
        onOpenChange={(o) => { if (!o) setEditFinanciador(null); setModalOpen(o); }}
        financiador={editFinanciador}
        onSave={handleSave}
      />
      <ConfirmDeleteDialog
        open={!!deleteFinanciador}
        onOpenChange={(o) => !o && setDeleteFinanciador(null)}
        title="Excluir financiador"
        description={`Tem certeza que deseja excluir "${deleteFinanciador?.nome}"?`}
        warningMessage="Esta ação não pode ser desfeita."
        showWarningIcon
        onConfirm={() => deleteFinanciador && deleteMutation.mutate(deleteFinanciador.id)}
      />
      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </>
  );
}
