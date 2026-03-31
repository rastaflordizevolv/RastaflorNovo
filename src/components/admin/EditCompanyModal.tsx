import { useState, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Upload } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { toast } from "@/hooks/use-toast";

const ESTADOS = [
  "AC","AL","AM","AP","BA","CE","DF","ES","GO","MA","MG","MS","MT",
  "PA","PB","PE","PI","PR","RJ","RN","RO","RR","RS","SC","SE","SP","TO",
];

const formSchema = z.object({
  email: z.string().email("E-mail inválido"),
  modulo: z.enum(["Coleta", "Restauração", "Ambos"], { required_error: "Selecione um módulo" }),
  endereco: z.string().min(3, "Endereço obrigatório"),
  contato: z.string().min(8, "Contato inválido"),
  cidade: z.string().min(2, "Cidade obrigatória"),
  estado: z.string().min(2, "Selecione o estado"),
  razao_social: z.string().min(3, "Razão social obrigatória"),
  cnpj: z.string().min(14, "CNPJ inválido"),
  tipo: z.enum(["Privada", "ONG", "Cooperativa"], { required_error: "Selecione o tipo" }),
});

type FormValues = z.infer<typeof formSchema>;

interface EditCompanyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  empresa?: any;
}

export function EditCompanyModal({ open, onOpenChange, empresa }: EditCompanyModalProps) {
  const queryClient = useQueryClient();
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", endereco: "", contato: "", cidade: "", razao_social: "", cnpj: "" },
  });

  useEffect(() => {
    if (empresa && open) {
      form.reset({
        email: empresa.email_admin || "",
        modulo: empresa.modulo || undefined,
        endereco: empresa.endereco || "",
        contato: empresa.contato || "",
        cidade: empresa.cidade || "",
        estado: empresa.estado || "",
        razao_social: empresa.razao_social,
        cnpj: empresa.cnpj,
        tipo: empresa.tipo || undefined,
      });
    }
  }, [empresa, open, form]);

  const updateMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      const { error } = await supabase.from("empresas").update({
        razao_social: data.razao_social,
        cnpj: data.cnpj,
        email_admin: data.email,
        modulo: data.modulo,
        tipo: data.tipo,
        endereco: data.endereco,
        contato: data.contato,
        cidade: data.cidade,
        estado: data.estado,
      }).eq("id", empresa.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-empresas"] });
      toast({ title: "Empresa atualizada com sucesso" });
      form.reset();
      setLogoFile(null);
      onOpenChange(false);
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao atualizar", description: err.message, variant: "destructive" });
    },
  });

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) setLogoFile(file);
  }, []);

  const onFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setLogoFile(file);
  }, []);

  const onSubmit = (data: FormValues) => updateMutation.mutate(data);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card">
        <DialogHeader>
          <DialogTitle className="text-card-foreground">Editar empresa</DialogTitle>
          <DialogDescription className="text-muted-foreground">Atualize os dados da empresa abaixo.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem><FormLabel>E-mail do Administrador</FormLabel><FormControl><Input placeholder="admin@empresa.com" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="modulo" render={({ field }) => (
                <FormItem><FormLabel>Módulo</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione o módulo" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Coleta">Coleta</SelectItem><SelectItem value="Restauração">Restauração</SelectItem><SelectItem value="Ambos">Ambos</SelectItem></SelectContent></Select><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="endereco" render={({ field }) => (
                <FormItem><FormLabel>Endereço da Empresa</FormLabel><FormControl><Input placeholder="Rua, número, bairro" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="contato" render={({ field }) => (
                <FormItem><FormLabel>Contato da Empresa</FormLabel><FormControl><Input placeholder="(11) 99999-9999" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="cidade" render={({ field }) => (
                <FormItem><FormLabel>Cidade da Empresa</FormLabel><FormControl><Input placeholder="São Paulo" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="estado" render={({ field }) => (
                <FormItem><FormLabel>Estado da Empresa</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione o estado" /></SelectTrigger></FormControl><SelectContent>{ESTADOS.map((uf) => <SelectItem key={uf} value={uf}>{uf}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="razao_social" render={({ field }) => (
                <FormItem><FormLabel>Razão Social</FormLabel><FormControl><Input placeholder="Empresa LTDA" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="cnpj" render={({ field }) => (
                <FormItem><FormLabel>CNPJ</FormLabel><FormControl><Input placeholder="00.000.000/0000-00" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="tipo" render={({ field }) => (
                <FormItem><FormLabel>Tipo de Empresa</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione o tipo" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Privada">Privada</SelectItem><SelectItem value="ONG">ONG</SelectItem><SelectItem value="Cooperativa">Cooperativa</SelectItem></SelectContent></Select><FormMessage /></FormItem>
              )} />
              <div className="space-y-2">
                <Label>Logo da Empresa</Label>
                <div
                  className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={onDrop}
                  onClick={() => document.getElementById("edit-logo-input")?.click()}
                >
                  <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  {logoFile ? <p className="text-sm text-card-foreground">{logoFile.name}</p> : <p className="text-sm text-muted-foreground">Arraste ou clique para enviar</p>}
                  <input id="edit-logo-input" type="file" accept="image/*" className="hidden" onChange={onFileSelect} />
                </div>
              </div>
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
