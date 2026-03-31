import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { Search, Plus, Pencil, Trash2, AlertTriangle } from "lucide-react";
import { RestauracaoTopbar } from "@/components/restauracao/RestauracaoTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { FornecedorModal } from "@/components/restauracao/FornecedorModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";

export default function Fornecedores() {
  const queryClient = useQueryClient();
  const empresaId = useEmpresaId();
  const [dicasOpen, setDicasOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editFornecedor, setEditFornecedor] = useState<any>(null);
  const [deleteFornecedor, setDeleteFornecedor] = useState<any>(null);
  const [bugOpen, setBugOpen] = useState(false);

  const { data: fornecedores = [], isLoading } = useQuery({
    queryKey: ["fornecedores", empresaId, search],
    queryFn: async () => {
      let q = supabase.from("fornecedores").select("*").order("created_at", { ascending: false });
      if (search) q = q.or(`razao_social.ilike.%${search}%,nome_fantasia.ilike.%${search}%,email.ilike.%${search}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const saveMutation = useMutation({
    mutationFn: async ({ data, id }: { data: any; id?: string }) => {
      if (id) {
        const { error } = await supabase.from("fornecedores").update(data).eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("fornecedores").insert({ ...data, empresa_id: empresaId });
        if (error) throw error;
      }
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["fornecedores"] });
      toast.success(vars.id ? "Fornecedor atualizado!" : "Fornecedor criado!");
      setModalOpen(false);
      setEditFornecedor(null);
    },
    onError: () => toast.error("Erro ao salvar."),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("fornecedores").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fornecedores"] });
      toast.success("Fornecedor excluído!");
      setDeleteFornecedor(null);
    },
    onError: () => toast.error("Erro ao excluir."),
  });

  const handleSave = (data: any) => {
    saveMutation.mutate({ data, id: editFornecedor?.id });
  };

  return (
    <>
      <RestauracaoTopbar onDicasClick={() => setDicasOpen(true)} />
      <div className="flex-1 p-6 lg:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Fornecedores</h1>
          <p className="text-muted-foreground text-sm">Gerencie os fornecedores</p>
          <span className="text-xs text-muted-foreground">Início &gt; Fornecedores</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Buscar fornecedores..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02] self-start sm:self-auto" onClick={() => { setEditFornecedor(null); setModalOpen(true); }}>
            <Plus className="w-4 h-4 mr-1" /> Novo Fornecedor
          </Button>
        </div>

        <Card className="dark:bg-[#1E2621] dark:border-white/10">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent bg-[#F8F8F8] dark:bg-[#0F3D26]/30">
                    <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Razão Social</TableHead>
                    <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">CNPJ</TableHead>
                    <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">E-mail</TableHead>
                    <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Criado em</TableHead>
                    <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Carregando...</TableCell></TableRow>
                  ) : fornecedores.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Nenhum fornecedor encontrado.</TableCell></TableRow>
                  ) : fornecedores.map((f: any) => (
                    <TableRow key={f.id} className="hover:bg-muted/50 dark:hover:bg-white/5 transition-colors">
                      <TableCell>
                        <div>
                          <p className="font-medium text-foreground dark:text-white">{f.razao_social}</p>
                          {f.nome_fantasia && <p className="text-xs text-muted-foreground dark:text-white/50">{f.nome_fantasia}</p>}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground dark:text-white/70">{f.cnpj || "—"}</TableCell>
                      <TableCell className="text-muted-foreground dark:text-white/70">{f.email || "—"}</TableCell>
                      <TableCell className="text-muted-foreground dark:text-white/70">{f.created_at ? new Date(f.created_at).toLocaleDateString("pt-BR") : "—"}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => { setEditFornecedor(f); setModalOpen(true); }}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => setDeleteFornecedor(f)}>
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
              Mostrando {fornecedores.length} fornecedores
            </div>
          </CardContent>
        </Card>

        <button className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white flex items-center justify-center shadow-lg hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110 z-40" onClick={() => setBugOpen(true)}>
          <AlertTriangle className="w-6 h-6" />
        </button>
      </div>

      <FornecedorModal
        open={modalOpen}
        onOpenChange={(o) => { if (!o) setEditFornecedor(null); setModalOpen(o); }}
        fornecedor={editFornecedor}
        onSave={handleSave}
      />
      <ConfirmDeleteDialog
        open={!!deleteFornecedor}
        onOpenChange={(o) => !o && setDeleteFornecedor(null)}
        title="Excluir Fornecedor"
        description={`Tem certeza que deseja excluir "${deleteFornecedor?.razao_social}"?`}
        warningMessage="Esta ação não pode ser desfeita."
        showWarningIcon
        onConfirm={() => deleteFornecedor && deleteMutation.mutate(deleteFornecedor.id)}
      />
      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </>
  );
}
