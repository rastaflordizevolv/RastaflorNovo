import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Upload, X } from "lucide-react";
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

// ── Masks ──
function maskCNPJ(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 14);
  return digits
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d)/, "$1-$2");
  }
  return digits
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2");
}

function unmask(value: string): string {
  return value.replace(/\D/g, "");
}

// ── Schema ──
const formSchema = z.object({
  email: z.string().email("E-mail inválido").max(100, "Máx. 100 caracteres"),
  modulo: z.enum(["Coleta", "Restauração", "Ambos"], { required_error: "Selecione um módulo" }),
  endereco: z.string().min(3, "Endereço obrigatório").max(200, "Máx. 200 caracteres"),
  contato: z.string().min(14, "Telefone inválido").max(15, "Telefone inválido"),
  cidade: z.string().min(2, "Cidade obrigatória").max(100, "Máx. 100 caracteres"),
  estado: z.string().min(2, "Selecione o estado"),
  razao_social: z.string().min(3, "Razão social obrigatória").max(150, "Máx. 150 caracteres"),
  cnpj: z.string().min(18, "CNPJ inválido").max(18, "CNPJ inválido"),
  tipo: z.enum(["Privada", "ONG", "Cooperativa"], { required_error: "Selecione o tipo" }),
});

type FormValues = z.infer<typeof formSchema>;

interface InviteCompanyModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InviteCompanyModal({ open, onOpenChange }: InviteCompanyModalProps) {
  const queryClient = useQueryClient();
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", endereco: "", contato: "", cidade: "", razao_social: "", cnpj: "" },
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      let logo_url: string | null = null;

      // Upload logo if provided
      if (logoFile) {
        const ext = logoFile.name.split(".").pop() || "png";
        const filePath = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("logos")
          .upload(filePath, logoFile, { contentType: logoFile.type });
        if (uploadError) throw new Error("Erro ao enviar logo: " + uploadError.message);

        const { data: urlData } = supabase.storage.from("logos").getPublicUrl(filePath);
        logo_url = urlData.publicUrl;
      }

      const { error } = await supabase.from("empresas").insert({
        razao_social: data.razao_social,
        cnpj: unmask(data.cnpj),
        email_admin: data.email,
        modulo: data.modulo,
        tipo: data.tipo,
        endereco: data.endereco,
        contato: unmask(data.contato),
        cidade: data.cidade,
        estado: data.estado,
        logo_url,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-empresas"] });
      toast({ title: "Empresa criada com sucesso" });
      form.reset();
      clearLogo();
      onOpenChange(false);
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao criar empresa", description: err.message, variant: "destructive" });
    },
  });

  const handleFile = (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "Arquivo muito grande", description: "Máximo 2MB", variant: "destructive" });
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast({ title: "Formato inválido", description: "Envie uma imagem", variant: "destructive" });
      return;
    }
    setLogoFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setLogoPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const clearLogo = () => { setLogoFile(null); setLogoPreview(null); };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  const onFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, []);

  const onSubmit = (data: FormValues) => createMutation.mutate(data);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card">
        <DialogHeader>
          <DialogTitle className="text-card-foreground">Convidar usuário e criar nova empresa</DialogTitle>
          <DialogDescription className="text-muted-foreground">Preencha os dados abaixo para enviar o convite.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField control={form.control} name="razao_social" render={({ field }) => (
                <FormItem>
                  <FormLabel>Razão Social</FormLabel>
                  <FormControl><Input placeholder="Empresa LTDA" maxLength={150} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="cnpj" render={({ field }) => (
                <FormItem>
                  <FormLabel>CNPJ</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="00.000.000/0000-00"
                      value={field.value}
                      onChange={(e) => field.onChange(maskCNPJ(e.target.value))}
                      maxLength={18}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel>E-mail do Administrador</FormLabel>
                  <FormControl><Input placeholder="admin@empresa.com" maxLength={100} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="contato" render={({ field }) => (
                <FormItem>
                  <FormLabel>Telefone</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="(11) 99999-9999"
                      value={field.value}
                      onChange={(e) => field.onChange(maskPhone(e.target.value))}
                      maxLength={15}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="endereco" render={({ field }) => (
                <FormItem>
                  <FormLabel>Endereço</FormLabel>
                  <FormControl><Input placeholder="Rua, número, bairro" maxLength={200} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="cidade" render={({ field }) => (
                <FormItem>
                  <FormLabel>Cidade</FormLabel>
                  <FormControl><Input placeholder="São Paulo" maxLength={100} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="estado" render={({ field }) => (
                <FormItem>
                  <FormLabel>Estado</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger></FormControl>
                    <SelectContent>{ESTADOS.map((uf) => <SelectItem key={uf} value={uf}>{uf}</SelectItem>)}</SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="modulo" render={({ field }) => (
                <FormItem>
                  <FormLabel>Módulo</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="Coleta">Coleta</SelectItem>
                      <SelectItem value="Restauração">Restauração</SelectItem>
                      <SelectItem value="Ambos">Ambos</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="tipo" render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Empresa</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="Privada">Privada</SelectItem>
                      <SelectItem value="ONG">ONG</SelectItem>
                      <SelectItem value="Cooperativa">Cooperativa</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="space-y-2">
                <Label>Logo da Empresa <span className="text-xs text-muted-foreground">(máx. 2MB)</span></Label>
                {logoPreview ? (
                  <div className="relative border rounded-lg p-3 flex items-center gap-3">
                    <img src={logoPreview} alt="Preview" className="w-14 h-14 object-contain rounded" />
                    <span className="text-sm text-foreground truncate flex-1">{logoFile?.name}</span>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={clearLogo}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={onDrop}
                    onClick={() => document.getElementById("logo-input")?.click()}
                  >
                    <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Arraste ou clique para enviar</p>
                    <input id="logo-input" type="file" accept="image/*" className="hidden" onChange={onFileSelect} />
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={createMutation.isPending} className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]">
                {createMutation.isPending ? "Criando..." : "Criar Empresa"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
