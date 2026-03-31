import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { RestauracaoTopbar } from "@/components/restauracao/RestauracaoTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Search, Plus, Pencil, Trash2, Mail, Users, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const roleBadge: Record<string, string> = {
  Administrador: "bg-[#DBEAFE] text-[#193CB8] border-none hover:bg-[#DBEAFE]",
  "Técnico Interno": "bg-[#F3F4F6] text-[#777777] border-none hover:bg-[#F3F4F6]",
  "Técnico Externo": "bg-[#F3F4F6] text-[#777777] border-none hover:bg-[#F3F4F6]",
  Financeiro: "bg-[#FEF9C2] text-[#1A1A1A] border-none hover:bg-[#FEF9C2]",
  "User Master": "bg-[#F3E8FF] text-[#6E11B0] border-none hover:bg-[#F3E8FF]",
};

export default function Equipe() {
  const queryClient = useQueryClient();
  const { profile } = useAuth();
  const empresaId = useEmpresaId();
  const [dicasOpen, setDicasOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingUser, setDeletingUser] = useState<any>(null);
  const [bugOpen, setBugOpen] = useState(false);

  const [formNome, setFormNome] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formRole, setFormRole] = useState("Técnico Interno");

  // Form state for editing existing user
  const [editNome, setEditNome] = useState("");
  const [editStatus, setEditStatus] = useState("Ativo");

  const isCompanyAdmin = profile?.role === "Administrador";
  const canManage = isCompanyAdmin;

  const { data: membros = [], isLoading } = useQuery({
    queryKey: ["equipe_users", empresaId, search],
    queryFn: async () => {
      let q = supabase
        .from("users")
        .select("id, nome, email, role, status, created_at, limite_contas")
        .eq("empresa_id", empresaId!)
        .order("created_at", { ascending: false });
      if (search) q = q.or(`nome.ilike.%${search}%,email.ilike.%${search}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  // Get current user's limite_contas
  const limiteContas = profile?.role === "Administrador"
    ? membros.find((m: any) => m.id === profile?.id)?.limite_contas ?? null
    : null;
  const currentCount = membros.length;
  const slotsRemaining = limiteContas != null ? limiteContas - currentCount : null;
  const limitReached = slotsRemaining != null && slotsRemaining <= 0;

  const createMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("create-user", {
        body: { nome: formNome, email: formEmail, password: formPassword, role: formRole },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipe_users"] });
      toast.success("Membro adicionado com sucesso!");
      resetCreateForm();
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erro ao criar membro.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const { error } = await supabase.from("users").update(data).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipe_users"] });
      toast.success("Membro atualizado!");
      setEditingUser(null);
    },
    onError: () => toast.error("Erro ao atualizar membro."),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("users").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipe_users"] });
      toast.success("Membro removido!");
      setDeleteOpen(false);
      setDeletingUser(null);
    },
    onError: () => toast.error("Erro ao excluir."),
  });

  const resetCreateForm = () => {
    setFormNome(""); setFormEmail(""); setFormPassword(""); setFormRole("Técnico Interno");
    setModalOpen(false);
  };

  const handleToggleStatus = (m: any) => {
    const newStatus = m.status === "Ativo" ? "Inativo" : "Ativo";
    updateMutation.mutate({ id: m.id, data: { status: newStatus } });
  };

  const openEdit = (m: any) => {
    setEditingUser(m);
    setEditNome(m.nome);
    setEditStatus(m.status || "Ativo");
  };

  const handleEditSave = () => {
    if (!editingUser) return;
    updateMutation.mutate({ id: editingUser.id, data: { nome: editNome, status: editStatus } });
  };

  return (
    <>
      <RestauracaoTopbar onDicasClick={() => setDicasOpen(true)} />
      <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Equipe</h1>
          <p className="text-muted-foreground text-sm">Gerencie a equipe de restauração</p>
          <span className="text-xs text-muted-foreground">Início &gt; Equipe</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Buscar por nome ou email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 dark:bg-[#1E2621] dark:border-white/10 dark:text-white" />
          </div>
          {canManage && (
            <div className="flex items-center gap-3">
              {slotsRemaining != null && (
                <span className="text-sm text-muted-foreground whitespace-nowrap">
                  {slotsRemaining} vaga{slotsRemaining !== 1 ? "s" : ""} restante{slotsRemaining !== 1 ? "s" : ""}
                </span>
              )}
              <Button
                className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
                onClick={() => setModalOpen(true)}
                disabled={limitReached}
              >
                <Plus className="w-4 h-4 mr-2" /> Adicionar Membro
              </Button>
            </div>
          )}
        </div>

        {limitReached && canManage && (
          <div className="rounded-lg bg-[#FEF9C2] border border-[#FEF9C2] p-4 text-sm text-[#1A1A1A]">
            Limite de contas atingido. Entre em contato com o administrador para aumentar o limite.
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Carregando...</div>
        ) : membros.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">Nenhum membro encontrado.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {membros.map((m: any) => (
              <Card key={m.id} className="transition-all duration-300 hover:shadow-lg dark:bg-[#1E2621] dark:border-white/10">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-foreground dark:text-white">{m.nome}</h3>
                        <Badge className={roleBadge[m.role] || "bg-[#F3F4F6] text-[#777777] border-none"}>
                          {m.role}
                        </Badge>
                      </div>
                      <Badge className={m.status === "Ativo" ? "bg-[#DBFCE7] text-[#016630] border-none hover:bg-[#DBFCE7] text-xs mt-1" : "bg-[#FFE2E2] text-[#E7000B] border-none hover:bg-[#FFE2E2] text-xs mt-1"}>
                        {m.status}
                      </Badge>
                    </div>
                    {canManage && m.id !== profile?.id && (
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(m)} className="p-2 rounded-lg hover:bg-muted dark:hover:bg-white/10 transition-colors">
                          <Pencil className="w-4 h-4 text-muted-foreground dark:text-white/60" />
                        </button>
                        <button onClick={() => handleToggleStatus(m)} className="p-2 rounded-lg hover:bg-muted dark:hover:bg-white/10 transition-colors">
                          <Users className="w-4 h-4 text-[#E7000B]" />
                        </button>
                        <button onClick={() => { setDeletingUser(m); setDeleteOpen(true); }} className="p-2 rounded-lg hover:bg-muted dark:hover:bg-white/10 transition-colors">
                          <Trash2 className="w-4 h-4 text-muted-foreground dark:text-white/60" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground dark:text-white/60">
                    <p className="flex items-center gap-2"><Mail className="w-4 h-4" />{m.email}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <button className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white flex items-center justify-center shadow-lg hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110 z-40" onClick={() => setBugOpen(true)}>
          <AlertTriangle className="w-6 h-6" />
        </button>
      </div>

      {/* Create Member Modal */}
      <Dialog open={modalOpen} onOpenChange={(o) => { if (!o) resetCreateForm(); else setModalOpen(o); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Adicionar Membro</DialogTitle>
            <DialogDescription>Crie uma nova conta para um membro da equipe.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome Completo <span className="text-[#E7000B]">*</span></Label>
              <Input value={formNome} onChange={(e) => setFormNome(e.target.value)} placeholder="Nome completo" />
            </div>
            <div className="space-y-2">
              <Label>E-mail <span className="text-[#E7000B]">*</span></Label>
              <Input type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} placeholder="email@exemplo.com" />
            </div>
            <div className="space-y-2">
              <Label>Senha <span className="text-[#E7000B]">*</span></Label>
              <Input type="password" value={formPassword} onChange={(e) => setFormPassword(e.target.value)} placeholder="Mínimo 6 caracteres" />
            </div>
            <div className="space-y-2">
              <Label>Perfil <span className="text-[#E7000B]">*</span></Label>
              <Select value={formRole} onValueChange={setFormRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Técnico Interno">Técnico Interno</SelectItem>
                  <SelectItem value="Técnico Externo">Técnico Externo</SelectItem>
                  <SelectItem value="Financeiro">Financeiro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetCreateForm}>Cancelar</Button>
            <Button
              onClick={() => createMutation.mutate()}
              disabled={!formNome || !formEmail || !formPassword || createMutation.isPending}
              className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
            >
              {createMutation.isPending ? "Criando..." : "Adicionar Membro"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Member Modal */}
      <Dialog open={!!editingUser} onOpenChange={(o) => { if (!o) setEditingUser(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Membro</DialogTitle>
            <DialogDescription>Atualize as informações do membro.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome</Label>
              <Input value={editNome} onChange={(e) => setEditNome(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={editStatus} onValueChange={setEditStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ativo">Ativo</SelectItem>
                  <SelectItem value="Inativo">Inativo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingUser(null)}>Cancelar</Button>
            <Button onClick={handleEditSave} className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white">
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={() => deletingUser && deleteMutation.mutate(deletingUser.id)}
        title="Excluir Membro"
        description={`Tem certeza que deseja excluir "${deletingUser?.nome}"?`}
        showWarningIcon
        warningMessage="Esta ação não pode ser desfeita."
      />
      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </>
  );
}
