import { useState } from "react";
import { Search, Plus, Pencil, Copy, Trash2, X } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { EditUserModal } from "@/components/admin/EditUserModal";
import { CreateUserModal } from "@/components/admin/CreateUserModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";

const perfilBadgeClasses: Record<string, string> = {
  "User Master": "bg-[#F3E8FF] text-[#6E11B0] border-transparent hover:bg-[#F3E8FF]",
  Administrador: "bg-[#DBEAFE] text-[#193CB8] border-transparent hover:bg-[#DBEAFE]",
  "Técnico Interno": "bg-[#F3F4F6] text-[#777777] border-transparent hover:bg-[#F3F4F6]",
  "Técnico Externo": "bg-[#F3F4F6] text-[#777777] border-transparent hover:bg-[#F3F4F6]",
  Financeiro: "bg-[#FEF9C2] text-[#1A1A1A] border-transparent hover:bg-[#FEF9C2]",
};

const statusBadgeClasses: Record<string, string> = {
  Ativo: "bg-[#DBFCE7] text-[#016630] border-transparent hover:bg-[#DBFCE7]",
  Inativo: "bg-[#FFE2E2] text-[#E7000B] border-transparent hover:bg-[#FFE2E2]",
  "Convite ADM": "bg-[#FEF9C2] text-[#1A1A1A] border-transparent hover:bg-[#FEF9C2]",
};

export default function Usuarios() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [empresaFilter, setEmpresaFilter] = useState("all");
  const [editUsuario, setEditUsuario] = useState<any>(null);
  const [deleteUsuario, setDeleteUsuario] = useState<any>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [copyingId, setCopyingId] = useState<string | null>(null);

  const { data: usuarios = [], isLoading } = useQuery({
    queryKey: ["admin-usuarios"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("users")
        .select("*, empresas:empresa_id(razao_social)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data.map((u: any) => ({
        ...u,
        empresa_nome: u.empresas?.razao_social || "-",
      }));
    },
  });

  const { data: empresasList = [] } = useQuery({
    queryKey: ["admin-empresas-list"],
    queryFn: async () => {
      const { data, error } = await supabase.from("empresas").select("id, razao_social").order("razao_social");
      if (error) throw error;
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("users").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-usuarios"] });
      toast({ title: "Usuário excluído com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao excluir", description: err.message, variant: "destructive" });
    },
  });

  const handleCopyLink = async (usuario: any) => {
    setCopyingId(usuario.id);
    try {
      const { data, error } = await supabase.functions.invoke("generate-login-link", {
        body: { user_id: usuario.id },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      await navigator.clipboard.writeText(data.url);
      toast({ title: "Link copiado!", description: `Link de login para ${usuario.nome} copiado para a área de transferência.` });
    } catch (err: any) {
      toast({ title: "Erro ao gerar link", description: err.message, variant: "destructive" });
    } finally {
      setCopyingId(null);
    }
  };

  const hasFilters = search !== "" || empresaFilter !== "all";
  const clearFilters = () => { setSearch(""); setEmpresaFilter("all"); };

  const filtered = usuarios
    .filter((u: any) => {
      const matchSearch = u.nome.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
      const matchEmpresa = empresaFilter === "all" || u.empresa_id === empresaFilter;
      return matchSearch && matchEmpresa;
    })
    .sort((a: any, b: any) => a.nome.localeCompare(b.nome));

  return (
    <>
      <AdminTopbar breadcrumb="Dashboard > Usuários" onInviteClick={() => {}} />

      <div className="flex-1 p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Usuários</h1>
            <p className="text-muted-foreground text-sm">Gerencie todos os usuários da plataforma</p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white gap-2">
            <Plus className="w-4 h-4" /> Novo Usuário
          </Button>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-3 mb-6">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Buscar por nome ou e-mail..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
              </div>
              <Select value={empresaFilter} onValueChange={setEmpresaFilter}>
                <SelectTrigger className="w-full md:w-[200px]"><SelectValue placeholder="Todas as empresas" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as empresas</SelectItem>
                  {empresasList.map((e: any) => <SelectItem key={e.id} value={e.id}>{e.razao_social}</SelectItem>)}
                </SelectContent>
              </Select>
              {hasFilters && (
                <Button variant="outline" onClick={clearFilters} className="gap-1"><X className="w-4 h-4" />Limpar filtros</Button>
              )}
            </div>

            {isLoading ? (
              <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Nome</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">E-mail</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Último Login</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Perfil</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Status</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Criado em</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((usuario: any) => (
                      <TableRow key={usuario.id} className="hover:bg-muted/50 dark:hover:bg-white/5 transition-colors">
                        <TableCell>
                          <div>
                            <span className="font-medium text-foreground">{usuario.nome}</span>
                            <p className="text-xs text-muted-foreground">{usuario.empresa_nome}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{usuario.email}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {usuario.ultimo_login ? new Date(usuario.ultimo_login).toLocaleDateString("pt-BR") : "-"}
                        </TableCell>
                        <TableCell>
                          <Badge className={perfilBadgeClasses[usuario.role || "Técnico Interno"] || perfilBadgeClasses["Técnico Interno"]}>{usuario.role || "-"}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusBadgeClasses[usuario.status || "Ativo"]}>{usuario.status || "Ativo"}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {usuario.created_at ? new Date(usuario.created_at).toLocaleDateString("pt-BR") : "-"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => setEditUsuario(usuario)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground"
                              disabled={copyingId === usuario.id}
                              onClick={() => handleCopyLink(usuario)}
                              title="Copiar link de login"
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => setDeleteUsuario(usuario)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filtered.length === 0 && (
                      <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">Nenhum usuário encontrado.</TableCell></TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <CreateUserModal open={showCreateModal} onOpenChange={setShowCreateModal} />
      <EditUserModal open={!!editUsuario} onOpenChange={(o) => !o && setEditUsuario(null)} usuario={editUsuario} />
      <ConfirmDeleteDialog
        open={!!deleteUsuario}
        onOpenChange={(o) => !o && setDeleteUsuario(null)}
        title="Excluir usuário"
        description={`Tem certeza que deseja excluir "${deleteUsuario?.nome}"? Esta ação não pode ser desfeita.`}
        onConfirm={() => { deleteMutation.mutate(deleteUsuario.id); setDeleteUsuario(null); }}
      />
    </>
  );
}
