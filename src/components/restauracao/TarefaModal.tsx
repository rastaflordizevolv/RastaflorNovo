import { useEffect, useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { X, Upload } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";

const formSchema = z.object({
  nome: z.string().min(1, "Nome obrigatório"),
  descricao: z.string().optional(),
  projeto_id: z.string().min(1, "Selecione um projeto"),
  responsavel_id: z.string().optional(),
  prioridade: z.enum(["Alta", "Média", "Baixa"], { required_error: "Selecione a prioridade" }),
  status: z.enum(["Pendente", "Em Andamento", "Finalizada"], { required_error: "Selecione o status" }),
  prazo: z.string().min(1, "Informe o prazo"),
});

type FormValues = z.infer<typeof formSchema>;

interface TarefaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tarefa?: any | null;
  onSave: (data: FormValues) => void;
}

export function TarefaModal({ open, onOpenChange, tarefa, onSave }: TarefaModalProps) {
  const isEdit = !!tarefa;
  const empresaId = useEmpresaId();
  const [files, setFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const { data: projetos = [] } = useQuery({
    queryKey: ["projetos_restauracao_select", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("projetos_restauracao").select("id, nome").order("nome");
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId && open,
  });

  const { data: users = [] } = useQuery({
    queryKey: ["users_select", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("users").select("id, nome").order("nome");
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId && open,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { nome: "", descricao: "", projeto_id: "", responsavel_id: "", prioridade: undefined, status: undefined, prazo: "" },
  });

  useEffect(() => {
    if (open) {
      if (tarefa) {
        form.reset({
          nome: tarefa.nome,
          descricao: tarefa.descricao || "",
          projeto_id: tarefa.projeto_id || "",
          responsavel_id: tarefa.responsavel_id || "",
          prioridade: tarefa.prioridade,
          status: tarefa.status,
          prazo: tarefa.prazo || "",
        });
      } else {
        form.reset({ nome: "", descricao: "", projeto_id: "", responsavel_id: "", prioridade: undefined, status: undefined, prazo: "" });
      }
      setFiles([]);
    }
  }, [open, tarefa, form]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    setFiles((prev) => [...prev, ...Array.from(e.dataTransfer.files)]);
  }, []);

  const onFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
  }, []);

  const onSubmit = (data: FormValues) => {
    onSave(data);
    form.reset();
    setFiles([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 bg-card gap-0 [&>button:last-child]:hidden">
        <div className="bg-[#0F3D26] px-6 py-4 flex items-center justify-between rounded-t-lg">
          <div>
            <DialogTitle className="text-white text-lg font-semibold">
              {isEdit ? "Editar Tarefa" : "Criar Nova Tarefa"}
            </DialogTitle>
            <DialogDescription className="text-white/70 text-sm">
              {isEdit ? "Atualize os dados da tarefa abaixo." : "Preencha os campos abaixo para criar uma nova tarefa."}
            </DialogDescription>
          </div>
          <button onClick={() => onOpenChange(false)} className="text-white/70 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="nome" render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome da Tarefa *</FormLabel>
                  <FormControl><Input placeholder="Ex: Análise de Solo" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="descricao" render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl><Textarea placeholder="Descreva a tarefa..." {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="projeto_id" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Projeto *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || undefined}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecione o projeto" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {projetos.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="responsavel_id" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Responsável</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || undefined}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecione o responsável" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {users.map((u: any) => <SelectItem key={u.id} value={u.id}>{u.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="prioridade" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prioridade *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? undefined}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecione a prioridade" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="Alta">Alta</SelectItem>
                        <SelectItem value="Média">Média</SelectItem>
                        <SelectItem value="Baixa">Baixa</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="status" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? undefined}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecione o status" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="Pendente">Pendente</SelectItem>
                        <SelectItem value="Em Andamento">Em Andamento</SelectItem>
                        <SelectItem value="Finalizada">Finalizada</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="prazo" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prazo *</FormLabel>
                    <FormControl><Input type="date" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="space-y-2">
                <FormLabel>Anexos</FormLabel>
                <div
                  className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
                    dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                  }`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  onClick={() => document.getElementById("tarefa-file-input")?.click()}
                >
                  <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  {files.length > 0 ? (
                    <p className="text-sm text-card-foreground">{files.map((f) => f.name).join(", ")}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground">Arraste arquivos ou clique para selecionar</p>
                  )}
                  <input id="tarefa-file-input" type="file" multiple className="hidden" onChange={onFileSelect} />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
                <Button type="submit" className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]">
                  {isEdit ? "Salvar Alterações" : "Criar Tarefa"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
