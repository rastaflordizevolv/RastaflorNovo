import { useEffect, useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { X, ImageIcon, Upload } from "lucide-react";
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
  projeto: z.string().min(1, "Selecione o projeto"),
  tipoAtividade: z.string().min(1, "Selecione o tipo"),
  dataAtividade: z.string().min(1, "Informe a data"),
  descricao: z.string().min(1, "Informe a descrição"),
  observacao: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface AtividadeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  atividade?: {
    id: string;
    projeto: string;
    tipoAtividade: string;
    dataAtividade: string;
    descricao: string;
    observacao: string;
  } | null;
  onSave: (data: FormValues) => void;
}


const tiposAtividade = [
  "Visita de área para plantio",
  "Coleta de sementes",
  "Preparação de solo",
  "Monitoramento",
  "Manutenção",
];

export function AtividadeModal({ open, onOpenChange, atividade, onSave }: AtividadeModalProps) {
  const isEdit = !!atividade;
  const empresaId = useEmpresaId();
  const [files, setFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const { data: projetos = [] } = useQuery({
    queryKey: ["projetos_restauracao_select", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projetos_restauracao")
        .select("id, nome")
        .order("nome");
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId && open,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { projeto: "", tipoAtividade: "", dataAtividade: "", descricao: "", observacao: "" },
  });

  useEffect(() => {
    if (open) {
      if (atividade) {
        form.reset({
          projeto: atividade.projeto,
          tipoAtividade: atividade.tipoAtividade,
          dataAtividade: atividade.dataAtividade,
          descricao: atividade.descricao,
          observacao: atividade.observacao,
        });
      } else {
        form.reset({ projeto: "", tipoAtividade: "", dataAtividade: "", descricao: "", observacao: "" });
      }
      setFiles([]);
    }
  }, [open, atividade, form]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    setFiles(prev => [...prev, ...Array.from(e.dataTransfer.files)]);
  }, []);

  const onFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
  }, []);

  const onSubmit = (data: FormValues) => {
    onSave(data);
    form.reset();
    setFiles([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card p-0 gap-0 [&>button:last-child]:hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-2 flex items-start justify-between">
          <div>
            <DialogTitle className="text-lg font-semibold text-foreground">
              {isEdit ? "Editar Atividade" : "Adicionar Nova Atividade"}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Preencha os dados da atividade realizada
            </DialogDescription>
          </div>
          <button onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="projeto" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Projeto *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecione o projeto" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {projetos.map((p: any) => (
                          <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="tipoAtividade" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de Atividade *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecione o tipo" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {tiposAtividade.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="dataAtividade" render={({ field }) => (
                <FormItem>
                  <FormLabel>Data da Atividade *</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="descricao" render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição *</FormLabel>
                  <FormControl><Textarea placeholder="Descreva a atividade realizada" rows={4} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="observacao" render={({ field }) => (
                <FormItem>
                  <FormLabel>Observação</FormLabel>
                  <FormControl><Textarea placeholder="Observações adicionais (opcional)" rows={3} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              {/* Upload */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Registro Fotográfico</label>
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                    dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                  }`}
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  onClick={() => document.getElementById("atividade-file-input")?.click()}
                >
                  <ImageIcon className="w-10 h-10 mx-auto mb-2 text-muted-foreground" />
                  {files.length > 0 ? (
                    <p className="text-sm text-card-foreground">{files.map(f => f.name).join(", ")}</p>
                  ) : (
                    <>
                      <p className="text-sm text-muted-foreground">Arraste uma imagem ou clique para selecionar</p>
                      <Button type="button" variant="outline" size="sm" className="mt-2 gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        Selecionar Imagem
                      </Button>
                    </>
                  )}
                  <input id="atividade-file-input" type="file" multiple accept="image/*" className="hidden" onChange={onFileSelect} />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
                <Button type="submit" className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white">
                  {isEdit ? "Salvar Alterações" : "Adicionar Atividade"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
