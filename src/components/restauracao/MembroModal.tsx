import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, X } from "lucide-react";

const schema = z.object({
  nome: z.string().trim().min(1, "Nome é obrigatório").max(100),
  email: z.string().trim().email("E-mail inválido").max(255),
  telefone: z.string().trim().min(1, "Telefone é obrigatório").max(30),
  funcao: z.string().min(1, "Selecione uma função"),
  status: z.string().min(1, "Selecione um status"),
  data_admissao: z.string().min(1, "Data é obrigatória"),
});

type FormData = z.infer<typeof schema>;

interface MembroModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  membro?: {
    id: string;
    nome: string;
    email: string;
    telefone: string;
    funcao: string;
    status: "Ativo" | "Inativo";
    data_admissao: string;
  } | null;
  onSubmit: (data: FormData) => void;
}

const funcoes = [
  "Coordenador de Campo",
  "Técnica de Coleta",
  "Assistente de Campo",
  "Especialista em Identificação",
  "Engenheiro Florestal",
  "Analista de Dados",
  "Supervisor de Plantio",
];

export function MembroModal({ open, onOpenChange, membro, onSubmit }: MembroModalProps) {
  const isEditing = !!membro;

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      nome: "",
      email: "",
      telefone: "",
      funcao: "",
      status: "Ativo",
      data_admissao: new Date().toLocaleDateString("pt-BR"),
    },
  });

  useEffect(() => {
    if (membro) {
      reset({
        nome: membro.nome,
        email: membro.email,
        telefone: membro.telefone,
        funcao: membro.funcao,
        status: membro.status,
        data_admissao: membro.data_admissao,
      });
    } else {
      reset({
        nome: "",
        email: "",
        telefone: "",
        funcao: "",
        status: "Ativo",
        data_admissao: new Date().toLocaleDateString("pt-BR"),
      });
    }
  }, [membro, open, reset]);

  const handleFormSubmit = (data: FormData) => {
    onSubmit(data);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0 gap-0 dark:bg-[#1E2621] dark:border-white/10 [&>button:last-child]:hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0F3D26]/10 dark:bg-white/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-[#0F3D26] dark:text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground dark:text-white">
                {isEditing ? "Editar Membro" : "Adicionar Novo Membro"}
              </h2>
              <p className="text-sm text-muted-foreground dark:text-white/60">
                {isEditing ? "Atualize as informações do membro" : "Preencha os dados do novo membro da equipe"}
              </p>
            </div>
          </div>
          <button onClick={() => onOpenChange(false)} className="p-1 rounded hover:bg-muted dark:hover:bg-white/10 transition-colors">
            <X className="w-5 h-5 text-muted-foreground dark:text-white/60" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="px-6 pb-6 space-y-4">
          {/* Nome */}
          <div>
            <Label className="text-foreground dark:text-white">Nome Completo <span className="text-[#E7000B]">*</span></Label>
            <Input
              {...register("nome")}
              placeholder="Ex: João Silva"
              className="mt-1 dark:bg-[#1E2621] dark:border-white/10 dark:text-white"
            />
            {errors.nome && <p className="text-xs text-[#E7000B] mt-1">{errors.nome.message}</p>}
          </div>

          {/* Email + Telefone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground dark:text-white">Email <span className="text-[#E7000B]">*</span></Label>
              <Input
                {...register("email")}
                placeholder="email@rastaflor.com"
                className="mt-1 dark:bg-[#1E2621] dark:border-white/10 dark:text-white"
              />
              {errors.email && <p className="text-xs text-[#E7000B] mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <Label className="text-foreground dark:text-white">Telefone <span className="text-[#E7000B]">*</span></Label>
              <Input
                {...register("telefone")}
                placeholder="(11) 98765-4321"
                className="mt-1 dark:bg-[#1E2621] dark:border-white/10 dark:text-white"
              />
              {errors.telefone && <p className="text-xs text-[#E7000B] mt-1">{errors.telefone.message}</p>}
            </div>
          </div>

          {/* Função */}
          <div>
            <Label className="text-foreground dark:text-white">Função <span className="text-[#E7000B]">*</span></Label>
            <Select value={watch("funcao")} onValueChange={(v) => setValue("funcao", v)}>
              <SelectTrigger className="mt-1 dark:bg-[#1E2621] dark:border-white/10 dark:text-white">
                <SelectValue placeholder="Selecione uma função" />
              </SelectTrigger>
              <SelectContent className="dark:bg-[#1E2621] dark:border-white/10">
                {funcoes.map((f) => (
                  <SelectItem key={f} value={f} className="dark:text-white dark:focus:bg-white/10">{f}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.funcao && <p className="text-xs text-[#E7000B] mt-1">{errors.funcao.message}</p>}
          </div>

          {/* Status + Data de Admissão */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground dark:text-white">Status <span className="text-[#E7000B]">*</span></Label>
              <Select value={watch("status")} onValueChange={(v) => setValue("status", v)}>
                <SelectTrigger className="mt-1 dark:bg-[#1E2621] dark:border-white/10 dark:text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="dark:bg-[#1E2621] dark:border-white/10">
                  <SelectItem value="Ativo" className="dark:text-white dark:focus:bg-white/10">Ativo</SelectItem>
                  <SelectItem value="Inativo" className="dark:text-white dark:focus:bg-white/10">Inativo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-foreground dark:text-white">Data de Admissão <span className="text-[#E7000B]">*</span></Label>
              <Input
                {...register("data_admissao")}
                placeholder="dd/mm/aaaa"
                className="mt-1 dark:bg-[#1E2621] dark:border-white/10 dark:text-white"
              />
              {errors.data_admissao && <p className="text-xs text-[#E7000B] mt-1">{errors.data_admissao.message}</p>}
            </div>
          </div>

          {/* Info box */}
          <div className="rounded-lg bg-[#0F3D26]/5 dark:bg-white/5 border border-[#0F3D26]/20 dark:border-white/10 p-4">
            <div className="flex items-start gap-2">
              <Users className="w-4 h-4 text-[#0F3D26] dark:text-emerald-400 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#0F3D26] dark:text-emerald-400">Informações importantes:</p>
                <ul className="text-xs text-[#0F3D26] dark:text-emerald-400/80 mt-1 space-y-0.5 list-disc pl-4">
                  <li>Todos os campos marcados com * são obrigatórios</li>
                  <li>O email será usado para login e comunicação</li>
                  <li>Membros inativos não terão acesso ao sistema</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 dark:border-white/10 dark:text-white dark:hover:bg-white/10"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
            >
              {isEditing ? "Salvar Alterações" : "Adicionar Membro"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
