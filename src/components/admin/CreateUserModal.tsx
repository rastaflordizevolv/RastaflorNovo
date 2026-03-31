import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

interface CreateUserModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const roles = ["User Master", "Administrador", "Técnico Interno", "Técnico Externo", "Financeiro"];

export function CreateUserModal({ open, onOpenChange }: CreateUserModalProps) {
  const queryClient = useQueryClient();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [empresaId, setEmpresaId] = useState("");
  const [role, setRole] = useState("Técnico Interno");
  const [limiteContas, setLimiteContas] = useState("");

  const { data: empresas = [] } = useQuery({
    queryKey: ["admin-empresas-list"],
    queryFn: async () => {
      const { data, error } = await supabase.from("empresas").select("id, razao_social").order("razao_social");
      if (error) throw error;
      return data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const body: any = { nome, email, password, empresa_id: empresaId || null, role };
      if (role === "Administrador" && limiteContas) {
        body.limite_contas = parseInt(limiteContas, 10);
      }
      const { data, error } = await supabase.functions.invoke("create-user", { body });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-usuarios"] });
      toast({ title: "Usuário criado com sucesso" });
      resetAndClose();
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao criar usuário", description: err.message, variant: "destructive" });
    },
  });

  const resetAndClose = () => {
    setNome(""); setEmail(""); setPassword(""); setEmpresaId(""); setRole("Técnico Interno"); setLimiteContas("");
    onOpenChange(false);
  };

  const isAdminMissingLimit = role === "Administrador" && !limiteContas;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) resetAndClose(); else onOpenChange(o); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Novo Usuário</DialogTitle>
          <DialogDescription>Preencha os dados para cadastrar um novo usuário na plataforma.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cu-nome">Nome</Label>
            <Input id="cu-nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome completo" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cu-email">E-mail</Label>
            <Input id="cu-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@exemplo.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cu-password">Senha</Label>
            <Input id="cu-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" />
          </div>
          <div className="space-y-2">
            <Label>Empresa</Label>
            <Select value={empresaId} onValueChange={setEmpresaId}>
              <SelectTrigger><SelectValue placeholder="Selecione a empresa" /></SelectTrigger>
              <SelectContent>
                {empresas.map((e: any) => (
                  <SelectItem key={e.id} value={e.id}>{e.razao_social}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Perfil</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {roles.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {role === "Administrador" && (
            <div className="space-y-2">
              <Label htmlFor="cu-limite">Limite de Contas <span className="text-[#E7000B]">*</span></Label>
              <Input
                id="cu-limite"
                type="number"
                min="1"
                value={limiteContas}
                onChange={(e) => setLimiteContas(e.target.value)}
                placeholder="Ex: 10"
              />
              <p className="text-xs text-muted-foreground">Quantidade máxima de usuários que este Administrador poderá criar.</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={resetAndClose}>Cancelar</Button>
          <Button
            onClick={() => createMutation.mutate()}
            disabled={!nome || !email || !password || !empresaId || isAdminMissingLimit || createMutation.isPending}
            className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
          >
            {createMutation.isPending ? "Criando..." : "Criar Usuário"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
