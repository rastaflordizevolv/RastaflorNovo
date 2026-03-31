import { useState } from "react";
import { Search, Plus, Pencil, Ban, Trash2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { InviteCompanyModal } from "@/components/admin/InviteCompanyModal";
import { EditCompanyModal } from "@/components/admin/EditCompanyModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";

const tipoBadgeClasses: Record<string, string> = {
  Privada: "bg-[#DBEAFE] text-[#193CB8] border-transparent hover:bg-[#DBEAFE]",
  ONG: "bg-[#DBEAFE] text-[#193CB8] border-transparent hover:bg-[#DBEAFE]",
  Cooperativa: "bg-[#F3E8FF] text-[#6E11B0] border-transparent hover:bg-[#F3E8FF]",
};

const statusBadgeClasses: Record<string, string> = {
  Ativo: "bg-[#DBFCE7] text-[#016630] border-transparent hover:bg-[#DBFCE7]",
  Inativo: "bg-[#FFE2E2] text-[#E7000B] border-transparent hover:bg-[#FFE2E2]",
};

export default function Empresas() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [editEmpresa, setEditEmpresa] = useState<any>(null);
  const [deleteEmpresa, setDeleteEmpresa] = useState<any>(null);

  const { data: empresas = [], isLoading } = useQuery({
    queryKey: ["admin-empresas"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("empresas")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("empresas").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-empresas"] });
      toast({ title: "Empresa excluída com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao excluir", description: err.message, variant: "destructive" });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, currentStatus }: { id: string; currentStatus: string }) => {
      const newStatus = currentStatus === "Ativo" ? "Inativo" : "Ativo";
      const { error } = await supabase.from("empresas").update({ status: newStatus }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-empresas"] });
      toast({ title: "Status atualizado" });
    },
  });

  const filtered = empresas.filter(
    (e) =>
      e.razao_social.toLowerCase().includes(search.toLowerCase()) ||
      e.cnpj.includes(search)
  );

  return (
    <>
      <AdminTopbar breadcrumb="Dashboard > Empresas" onInviteClick={() => setModalOpen(true)} />

      <div className="flex-1 p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Empresas</h1>
            <p className="text-muted-foreground text-sm">Gerencie os clientes da plataforma</p>
          </div>
          <Button
            className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02] self-start sm:self-auto"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="w-4 h-4 mr-1" /> Adicionar Empresa
          </Button>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="relative max-w-md mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Buscar por nome ou CNPJ..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>

            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Razão Social</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">CNPJ</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Tipo</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Módulo</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Status</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Criado em</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((empresa) => (
                      <TableRow key={empresa.id} className="hover:bg-muted/50 dark:hover:bg-white/5 transition-colors">
                        <TableCell className="font-medium text-foreground">{empresa.razao_social}</TableCell>
                        <TableCell className="text-muted-foreground">{empresa.cnpj}</TableCell>
                        <TableCell>
                          <Badge className={tipoBadgeClasses[empresa.tipo || "Privada"] || tipoBadgeClasses.Privada}>{empresa.tipo || "-"}</Badge>
                        </TableCell>
                        <TableCell className="text-foreground">{empresa.modulo || "-"}</TableCell>
                        <TableCell>
                          <Badge className={statusBadgeClasses[empresa.status || "Ativo"]}>{empresa.status || "Ativo"}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {empresa.created_at ? new Date(empresa.created_at).toLocaleDateString("pt-BR") : "-"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => setEditEmpresa(empresa)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => toggleStatusMutation.mutate({ id: empresa.id, currentStatus: empresa.status || "Ativo" })}>
                              <Ban className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => setDeleteEmpresa(empresa)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filtered.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground py-8">Nenhuma empresa encontrada.</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <InviteCompanyModal open={modalOpen} onOpenChange={setModalOpen} />
      <EditCompanyModal open={!!editEmpresa} onOpenChange={(o) => !o && setEditEmpresa(null)} empresa={editEmpresa} />
      <ConfirmDeleteDialog
        open={!!deleteEmpresa}
        onOpenChange={(o) => !o && setDeleteEmpresa(null)}
        title="Excluir empresa"
        description={`Tem certeza que deseja excluir "${deleteEmpresa?.razao_social}"? Esta ação não pode ser desfeita.`}
        onConfirm={() => { deleteMutation.mutate(deleteEmpresa.id); setDeleteEmpresa(null); }}
      />
    </>
  );
}
