import { useState } from "react";
import { Eye, CheckCircle, Plus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

const statusBadgeClasses: Record<string, string> = {
  aberto: "bg-[#FFE2E2] text-[#E7000B] border-transparent hover:bg-[#FFE2E2]",
  Pendente: "bg-[#FFE2E2] text-[#E7000B] border-transparent hover:bg-[#FFE2E2]",
  em_andamento: "bg-[#DBEAFE] text-[#193CB8] border-transparent hover:bg-[#DBEAFE]",
  solucionado: "bg-[#FEF9C2] text-[#1A1A1A] border-transparent hover:bg-[#FEF9C2]",
  Solucionado: "bg-[#FEF9C2] text-[#1A1A1A] border-transparent hover:bg-[#FEF9C2]",
};

const statusOptions = [
  { value: "aberto", label: "Pendente" },
  { value: "em_andamento", label: "Em andamento" },
  { value: "solucionado", label: "Solucionado" },
];

export default function BugsReportados() {
  const queryClient = useQueryClient();
  const [selectedBug, setSelectedBug] = useState<any>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");

  const { data: bugs = [], isLoading } = useQuery({
    queryKey: ["admin-bugs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bugs_reportados")
        .select("*, users:usuario_id(nome, email)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data.map((b: any) => ({
        ...b,
        nome_usuario: b.users?.nome || "-",
        email_usuario: b.users?.email || "-",
      }));
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Não autenticado");
      const { error } = await supabase.from("bugs_reportados").insert({
        titulo,
        descricao,
        usuario_id: user.id,
        status: "aberto",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-bugs"] });
      toast({ title: "Bug registrado com sucesso" });
      setTitulo(""); setDescricao(""); setShowCreate(false);
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao registrar bug", description: err.message, variant: "destructive" });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("bugs_reportados").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["admin-bugs"] });
      toast({ title: "Status atualizado" });
      if (selectedBug?.id === vars.id) {
        setSelectedBug((prev: any) => prev ? { ...prev, status: vars.status } : null);
      }
    },
  });

  const displayStatus = (s: string) => {
    if (s === "aberto" || s === "Pendente") return "Pendente";
    if (s === "em_andamento") return "Em andamento";
    if (s === "solucionado" || s === "Solucionado") return "Solucionado";
    return s;
  };

  return (
    <>
      <AdminTopbar breadcrumb="Dashboard > Bugs" onInviteClick={() => {}} />

      <div className="flex-1 p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Bugs Reportados</h1>
            <p className="text-muted-foreground text-sm">Acompanhe e gerencie os tickets de erro da plataforma</p>
          </div>
          <Button onClick={() => setShowCreate(true)} className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white gap-2">
            <Plus className="w-4 h-4" /> Novo Bug
          </Button>
        </div>

        <Card>
          <CardContent className="p-6">
            {isLoading ? (
              <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : bugs.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Nenhum bug reportado.</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Título</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Descrição</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Usuário</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Status</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground">Criado em</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider font-semibold text-muted-foreground text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bugs.map((bug: any) => (
                      <TableRow key={bug.id} className="hover:bg-muted/50 dark:hover:bg-white/5 transition-colors">
                        <TableCell className="font-medium text-foreground">{bug.titulo}</TableCell>
                        <TableCell className="text-muted-foreground max-w-xs truncate">{bug.descricao}</TableCell>
                        <TableCell>
                          <div>
                            <span className="text-foreground">{bug.nome_usuario}</span>
                            <p className="text-xs text-muted-foreground">{bug.email_usuario}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusBadgeClasses[bug.status || "aberto"]}>{displayStatus(bug.status || "aberto")}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {bug.created_at ? new Date(bug.created_at).toLocaleDateString("pt-BR") : "-"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => setSelectedBug(bug)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create Bug Modal */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Novo Bug</DialogTitle>
            <DialogDescription>Registre um novo ticket de erro na plataforma.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bug-titulo">Título</Label>
              <Input id="bug-titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Resumo do problema" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bug-desc">Descrição</Label>
              <Textarea id="bug-desc" value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Descreva o bug em detalhes..." rows={4} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setTitulo(""); setDescricao(""); setShowCreate(false); }}>Cancelar</Button>
            <Button
              onClick={() => createMutation.mutate()}
              disabled={!titulo || !descricao || createMutation.isPending}
              className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
            >
              {createMutation.isPending ? "Salvando..." : "Registrar Bug"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View/Edit Status Modal */}
      <Dialog open={!!selectedBug} onOpenChange={(o) => !o && setSelectedBug(null)}>
        <DialogContent className="max-w-lg bg-card">
          <DialogHeader>
            <DialogTitle className="text-card-foreground">Detalhes do Bug</DialogTitle>
            <DialogDescription className="text-muted-foreground">Informações completas do ticket reportado.</DialogDescription>
          </DialogHeader>
          {selectedBug && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Título</p>
                  <p className="text-sm text-foreground">{selectedBug.titulo}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Status</p>
                  <Select
                    value={selectedBug.status || "aberto"}
                    onValueChange={(val) => updateStatusMutation.mutate({ id: selectedBug.id, status: val })}
                  >
                    <SelectTrigger className="w-[180px] h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Usuário</p>
                  <p className="text-sm text-foreground">{selectedBug.nome_usuario}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">E-mail</p>
                  <p className="text-sm text-muted-foreground">{selectedBug.email_usuario}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Criado em</p>
                  <p className="text-sm text-muted-foreground">{selectedBug.created_at ? new Date(selectedBug.created_at).toLocaleDateString("pt-BR") : "-"}</p>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-muted-foreground mb-1">Descrição</p>
                <p className="text-sm text-foreground leading-relaxed">{selectedBug.descricao}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
