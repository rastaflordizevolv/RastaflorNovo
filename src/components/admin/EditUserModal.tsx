import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { toast } from "@/hooks/use-toast";

const formSchema = z.object({
  nome: z.string().min(2, "Nome obrigatório"),
  email: z.string().email("E-mail inválido"),
  empresa_id: z.string().min(1, "Selecione a empresa"),
  role: z.enum(["User Master", "Administrador", "Técnico Interno", "Técnico Externo", "Financeiro"], { required_error: "Selecione o perfil" }),
  status: z.enum(["Ativo", "Inativo", "Convite ADM"], { required_error: "Selecione o status" }),
});

type FormValues = z.infer<typeof formSchema>;

interface EditUserModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  usuario?: any;
}

export function EditUserModal({ open, onOpenChange, usuario }: EditUserModalProps) {
  const queryClient = useQueryClient();

  const { data: empresasList = [] } = useQuery({
    queryKey: ["empresas-select"],
    queryFn: async () => {
      const { data, error } = await supabase.from("empresas").select("id, razao_social").order("razao_social");
      if (error) throw error;
      return data;
    },
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { nome: "", email: "", empresa_id: "" },
  });

  useEffect(() => {
    if (usuario && open) {
      form.reset({
        nome: usuario.nome,
        email: usuario.email,
        empresa_id: usuario.empresa_id || "",
        role: usuario.role || "Técnico Interno",
        status: usuario.status || "Ativo",
      });
    }
  }, [usuario, open, form]);

  const updateMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      const { error } = await supabase.from("users").update({
        nome: data.nome,
        email: data.email,
        empresa_id: data.empresa_id,
        role: data.role,
        status: data.status,
      }).eq("id", usuario.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-usuarios"] });
      toast({ title: "Usuário atualizado com sucesso" });
      form.reset();
      onOpenChange(false);
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao atualizar", description: err.message, variant: "destructive" });
    },
  });

  const onSubmit = (data: FormValues) => updateMutation.mutate(data);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card">
        <DialogHeader>
          <DialogTitle className="text-card-foreground">Editar usuário</DialogTitle>
          <DialogDescription className="text-muted-foreground">Atualize os dados do usuário abaixo.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField control={form.control} name="nome" render={({ field }) => (
                <FormItem><FormLabel>Nome</FormLabel><FormControl><Input placeholder="Nome completo" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem><FormLabel>E-mail</FormLabel><FormControl><Input placeholder="email@exemplo.com" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="empresa_id" render={({ field }) => (
                <FormItem><FormLabel>Empresa</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione a empresa" /></SelectTrigger></FormControl><SelectContent>{empresasList.map((e: any) => <SelectItem key={e.id} value={e.id}>{e.razao_social}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="role" render={({ field }) => (
                <FormItem><FormLabel>Perfil</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione o perfil" /></SelectTrigger></FormControl><SelectContent><SelectItem value="User Master">User Master</SelectItem><SelectItem value="Administrador">Administrador</SelectItem><SelectItem value="Técnico Interno">Técnico Interno</SelectItem><SelectItem value="Técnico Externo">Técnico Externo</SelectItem><SelectItem value="Financeiro">Financeiro</SelectItem></SelectContent></Select><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem><FormLabel>Status</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione o status" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Ativo">Ativo</SelectItem><SelectItem value="Inativo">Inativo</SelectItem><SelectItem value="Convite ADM">Convite ADM</SelectItem></SelectContent></Select><FormMessage /></FormItem>
              )} />
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={updateMutation.isPending} className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]">
                {updateMutation.isPending ? "Salvando..." : "Salvar Alterações"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
