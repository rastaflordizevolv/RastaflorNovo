import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import {
  Dialog, DialogContent, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";

const maskPhone = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : "";
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

const maskCnpj = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 14);
  if (digits.length <= 2) return digits;
  if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  if (digits.length <= 8) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
  if (digits.length <= 12) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
};

const formSchema = z.object({
  razao_social: z.string().min(1, "Razão Social obrigatória").max(150, "Máximo 150 caracteres"),
  nome_fantasia: z.string().max(150, "Máximo 150 caracteres").optional(),
  cnpj: z.string().max(18, "CNPJ inválido").optional(),
  telefone: z.string().max(15, "Telefone inválido").optional(),
  endereco: z.string().max(200, "Máximo 200 caracteres").optional(),
  email: z.string().max(255, "Máximo 255 caracteres").email("E-mail inválido").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof formSchema>;

interface FornecedorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fornecedor?: {
    id: string;
    razao_social: string;
    nome_fantasia: string;
    cnpj: string;
    email: string;
    telefone: string;
    endereco: string;
  } | null;
  onSave: (data: FormValues) => void;
}

export function FornecedorModal({ open, onOpenChange, fornecedor, onSave }: FornecedorModalProps) {
  const isEdit = !!fornecedor;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { razao_social: "", nome_fantasia: "", cnpj: "", telefone: "", endereco: "", email: "" },
  });

  useEffect(() => {
    if (open) {
      if (fornecedor) {
        form.reset({
          razao_social: fornecedor.razao_social,
          nome_fantasia: fornecedor.nome_fantasia,
          cnpj: fornecedor.cnpj,
          telefone: fornecedor.telefone,
          endereco: fornecedor.endereco,
          email: fornecedor.email,
        });
      } else {
        form.reset({ razao_social: "", nome_fantasia: "", cnpj: "", telefone: "", endereco: "", email: "" });
      }
    }
  }, [open, fornecedor, form]);

  const onSubmit = (data: FormValues) => {
    onSave(data);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 bg-card gap-0 [&>button:last-child]:hidden">
        <div className="bg-[#0F3D26] px-6 py-4 flex items-center justify-between rounded-t-lg">
          <div>
            <DialogTitle className="text-white text-lg font-semibold">
              {isEdit ? "Editar Fornecedor" : "Novo Fornecedor"}
            </DialogTitle>
            <DialogDescription className="text-white/70 text-sm">
              {isEdit ? "Atualize os dados do fornecedor." : "Preencha os campos para cadastrar um novo fornecedor."}
            </DialogDescription>
          </div>
          <button onClick={() => onOpenChange(false)} className="text-white/70 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="razao_social" render={({ field }) => (
                <FormItem>
                  <FormLabel>Razão Social *</FormLabel>
                  <FormControl><Input placeholder="Ex: Viveiro Natureza Ltda" maxLength={150} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="nome_fantasia" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Fantasia</FormLabel>
                    <FormControl><Input placeholder="Ex: Viveiro Natureza" maxLength={150} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="cnpj" render={({ field }) => (
                  <FormItem>
                    <FormLabel>CNPJ</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="00.000.000/0000-00"
                        maxLength={18}
                        {...field}
                        onChange={(e) => field.onChange(maskCnpj(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="telefone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telefone</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="(00) 00000-0000"
                        maxLength={15}
                        {...field}
                        onChange={(e) => field.onChange(maskPhone(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-mail</FormLabel>
                    <FormControl><Input placeholder="contato@empresa.com" maxLength={255} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="endereco" render={({ field }) => (
                <FormItem>
                  <FormLabel>Endereço</FormLabel>
                  <FormControl><Input placeholder="Cidade, Estado" maxLength={200} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancelar
                </Button>
                <Button type="submit" className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]">
                  {isEdit ? "Salvar Alterações" : "Criar Fornecedor"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
