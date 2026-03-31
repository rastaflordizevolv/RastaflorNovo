import { useEffect, useCallback } from "react";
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
  nome: z.string().min(1, "Nome obrigatório").max(150, "Máximo 150 caracteres"),
  representante: z.string().max(100, "Máximo 100 caracteres").optional(),
  cnpj: z.string().max(18, "CNPJ inválido").optional(),
  telefone: z.string().max(15, "Telefone inválido").optional(),
  endereco: z.string().max(200, "Máximo 200 caracteres").optional(),
  email: z.string().max(255, "Máximo 255 caracteres").email("E-mail inválido").optional().or(z.literal("")),
  valor_investido: z.string().max(20, "Valor inválido").optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface FinanciadorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  financiador?: {
    id: string;
    nome: string;
    representante: string;
    cnpj: string;
    email: string;
    telefone: string;
    endereco: string;
    valor_investido: number;
  } | null;
  onSave: (data: any) => void;
}

export function FinanciadorModal({ open, onOpenChange, financiador, onSave }: FinanciadorModalProps) {
  const isEdit = !!financiador;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { nome: "", representante: "", cnpj: "", telefone: "", endereco: "", email: "", valor_investido: "" },
  });

  useEffect(() => {
    if (open) {
      if (financiador) {
        form.reset({
          nome: financiador.nome,
          representante: financiador.representante,
          cnpj: financiador.cnpj,
          telefone: financiador.telefone,
          endereco: financiador.endereco,
          email: financiador.email,
          valor_investido: financiador.valor_investido.toString(),
        });
      } else {
        form.reset({ nome: "", representante: "", cnpj: "", telefone: "", endereco: "", email: "", valor_investido: "" });
      }
    }
  }, [open, financiador, form]);

  const onSubmit = (data: FormValues) => {
    onSave({
      ...data,
      valor_investido: data.valor_investido ? parseFloat(data.valor_investido.replace(/[^\d.,]/g, "").replace(",", ".")) : 0,
    });
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 bg-card gap-0 [&>button:last-child]:hidden">
        <div className="bg-[#0F3D26] px-6 py-4 flex items-center justify-between rounded-t-lg">
          <div>
            <DialogTitle className="text-white text-lg font-semibold">
              {isEdit ? "Editar Financiador" : "Novo Financiador"}
            </DialogTitle>
            <DialogDescription className="text-white/70 text-sm">
              {isEdit ? "Atualize os dados do financiador." : "Preencha os campos para cadastrar um novo financiador."}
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
                  <FormLabel>Nome do Financiador *</FormLabel>
                  <FormControl><Input placeholder="Ex: Banco Nacional de Desenvolvimento" maxLength={150} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="representante" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome do Representante</FormLabel>
                    <FormControl><Input placeholder="Ex: Carlos Mendes" maxLength={100} {...field} /></FormControl>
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

                <FormField control={form.control} name="endereco" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Endereço</FormLabel>
                    <FormControl><Input placeholder="Cidade, Estado" maxLength={200} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="valor_investido" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Valor Investido (R$)</FormLabel>
                    <FormControl><Input placeholder="R$ 0,00" maxLength={20} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                  Cancelar
                </Button>
                <Button type="submit" className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]">
                  {isEdit ? "Salvar Alterações" : "Criar Financiamento"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
