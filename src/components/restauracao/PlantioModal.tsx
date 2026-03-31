import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { X } from "lucide-react";
import {
  Dialog, DialogContent, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";

const formSchema = z.object({
  projeto_id: z.string().min(1, "Selecione o projeto"),
  area: z.string().min(1, "Informe a área"),
  hectares: z.string().min(1, "Informe os hectares"),
  modelo: z.string().min(1, "Selecione o modelo"),
  mudas: z.string().optional(),
  sementes: z.string().optional(),
  data: z.string().min(1, "Informe a data"),
});

type FormValues = z.infer<typeof formSchema>;

interface PlantioModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plantio?: any | null;
  onSave: (data: FormValues) => void;
}

const modelosRestauracao = [
  "Plantio Misto (Mudas e Sementes)",
  "Plantio de Mudas",
  "Semeadura Direta",
  "Nucleação",
  "Condução da Regeneração Natural",
];

export function PlantioModal({ open, onOpenChange, plantio, onSave }: PlantioModalProps) {
  const isEdit = !!plantio;
  const empresaId = useEmpresaId();

  const { data: projetos = [] } = useQuery({
    queryKey: ["projetos_restauracao_select", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("projetos_restauracao").select("id, nome").order("nome");
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId && open,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { projeto_id: "", area: "", hectares: "", modelo: "", mudas: "", sementes: "", data: "" },
  });

  useEffect(() => {
    if (open) {
      if (plantio) {
        form.reset({
          projeto_id: plantio.projeto_id || "",
          area: plantio.area_texto || "",
          hectares: String(plantio.hectares_plantados || ""),
          modelo: plantio.modelo_restauracao || "",
          mudas: String(plantio.numero_mudas || ""),
          sementes: String(plantio.volume_sementes_kg || ""),
          data: plantio.data_plantio || "",
        });
      } else {
        form.reset({ projeto_id: "", area: "", hectares: "", modelo: "", mudas: "", sementes: "", data: "" });
      }
    }
  }, [open, plantio, form]);

  const onSubmit = (data: FormValues) => {
    onSave(data);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card p-0 gap-0 [&>button:last-child]:hidden">
        <div className="bg-[#0F3D26] px-6 py-4 flex items-center justify-between rounded-t-lg">
          <div>
            <DialogTitle className="text-white text-lg font-semibold">
              {isEdit ? "Editar Plantio" : "Registrar Plantio"}
            </DialogTitle>
            <DialogDescription className="sr-only">Formulário de plantio</DialogDescription>
          </div>
          <button onClick={() => onOpenChange(false)} className="text-white/70 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="projeto_id" render={({ field }) => (
                <FormItem>
                  <FormLabel>Projeto *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder="Selecione o projeto" /></SelectTrigger></FormControl>
                    <SelectContent>
                      {projetos.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="area" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Área de restauração *</FormLabel>
                    <FormControl><Input placeholder="Digite o nome da área" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="hectares" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hectares plantados *</FormLabel>
                    <FormControl><Input placeholder="Ex: 777" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="modelo" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Modelo de restauração *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecione o modelo" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {modelosRestauracao.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="mudas" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nº de mudas</FormLabel>
                    <FormControl><Input placeholder="Ex: 222" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="sementes" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Volume de sementes (Kg)</FormLabel>
                    <FormControl><Input placeholder="Ex: 222" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="data" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data do plantio *</FormLabel>
                    <FormControl><Input type="date" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
                <Button type="submit" className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white">
                  {isEdit ? "Salvar Alterações" : "Registrar Plantio"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
