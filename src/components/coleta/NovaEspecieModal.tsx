import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { useCreateEspecie } from "@/hooks/useColetaData";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { ChevronDown } from "lucide-react";

interface NovaEspecieModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const ESTAGIOS_FENOLOGIA = [
  "Florescendo", "Frutificando", "Fruto Verde", "Fruto Maduro", "Fruto Dispersando", "Vegetativo",
];

const initialForm = {
  nomePopular: "",
  familia: "",
  genero: "",
  especie: "",
  estagioSucessional: "",
  estagio: "",
  mesesFloracao: [] as string[],
  mesesFrutificacao: [] as string[],
};

export function NovaEspecieModal({ open, onOpenChange }: NovaEspecieModalProps) {
  const [form, setForm] = useState(initialForm);
  const createEspecie = useCreateEspecie();
  const empresaId = useEmpresaId();

  const handleSave = () => {
    if (!form.nomePopular) return;
    if (!empresaId) {
      toast.error("Seu usuário não está vinculado a uma empresa. Contate o administrador.");
      return;
    }
    const nomeCientifico = [form.genero, form.especie].filter(Boolean).join(" ");
    createEspecie.mutate(
      {
        nome_popular: form.nomePopular,
        nome_cientifico: nomeCientifico || form.nomePopular,
        familia_botanica: form.familia || undefined,
        genero: form.genero || undefined,
        categoria_sucessional: form.estagioSucessional || undefined,
        meses_floracao: form.mesesFloracao.length > 0 ? form.mesesFloracao : undefined,
        meses_frutificacao: form.mesesFrutificacao.length > 0 ? form.mesesFrutificacao : undefined,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          setForm(initialForm);
        },
      }
    );
  };

  const toggleMonth = (field: "mesesFloracao" | "mesesFrutificacao", month: string) => {
    setForm((prev) => {
      const current = prev[field];
      return {
        ...prev,
        [field]: current.includes(month)
          ? current.filter((m) => m !== month)
          : [...current, month],
      };
    });
  };

  const monthsLabel = (selected: string[]) =>
    selected.length === 0
      ? "Clique aqui para escolher os meses"
      : selected.join(", ");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden flex flex-col dark:bg-[#1E2621] dark:border-white/10 max-h-[90vh]">
        <DialogHeader className="px-6 pt-6 pb-3 border-b border-border dark:border-white/10 shrink-0">
          <DialogTitle className="text-lg font-bold text-foreground">Cadastro de espécie</DialogTitle>
        </DialogHeader>

        <div className="flex-1 px-6 py-5 space-y-5 overflow-y-auto">
          {/* Nome Popular */}
          <div>
            <Label className="text-sm font-semibold">Nome Popular <span className="text-[#E7000B]">*</span></Label>
            <Input placeholder="Nome popular" value={form.nomePopular} onChange={(e) => setForm({ ...form, nomePopular: e.target.value })} className="mt-1" />
          </div>

          {/* Família */}
          <div>
            <Label className="text-sm font-semibold">Família</Label>
            <Input placeholder="Família" value={form.familia} onChange={(e) => setForm({ ...form, familia: e.target.value })} className="mt-1" />
          </div>

          {/* Nome científico */}
          <div>
            <h3 className="text-sm font-bold text-foreground mb-3">Nome científico da espécie</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-semibold">Gênero</Label>
                <Input placeholder="Gênero" value={form.genero} onChange={(e) => setForm({ ...form, genero: e.target.value })} className="mt-1" />
              </div>
              <div>
                <Label className="text-sm font-semibold">Espécie</Label>
                <Input placeholder="Espécie" value={form.especie} onChange={(e) => setForm({ ...form, especie: e.target.value })} className="mt-1" />
              </div>
            </div>
          </div>

          {/* Classe sucessional - múltipla escolha */}
          <div>
            <Label className="text-sm font-semibold">Classe sucessional</Label>
            <div className="mt-2 space-y-2">
              {[
                { value: "pioneira", label: "Pioneira" },
                { value: "secundaria_inicial", label: "Secundária Inicial" },
                { value: "secundaria_tardia", label: "Secundária Tardia" },
                { value: "climax", label: "Clímax" },
              ].map((opt) => (
                <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                  <Checkbox
                    checked={form.estagioSucessional.split(",").filter(Boolean).includes(opt.value)}
                    onCheckedChange={(checked) => {
                      const current = form.estagioSucessional.split(",").filter(Boolean);
                      const updated = checked
                        ? [...current, opt.value]
                        : current.filter((v) => v !== opt.value);
                      setForm({ ...form, estagioSucessional: updated.join(",") });
                    }}
                  />
                  <span className="text-sm">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Estágio fenológico */}
          <div>
            <Label className="text-sm font-semibold">Estágio</Label>
            <Select value={form.estagio} onValueChange={(v) => setForm({ ...form, estagio: v })}>
              <SelectTrigger className="mt-1"><SelectValue placeholder="Selecione o estágio fenológico" /></SelectTrigger>
              <SelectContent>
                {ESTAGIOS_FENOLOGIA.map((e) => (
                  <SelectItem key={e} value={e}>{e}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Meses de Floração */}
          <div>
            <Label className="text-sm font-semibold">Meses de Floração</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full mt-1 justify-between font-normal text-left h-10 truncate">
                  <span className="truncate">{monthsLabel(form.mesesFloracao)}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[--radix-popover-trigger-width] p-2" align="start">
                <div className="grid grid-cols-2 gap-1">
                  {MESES.map((mes) => (
                    <label key={mes} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted cursor-pointer text-sm">
                      <Checkbox checked={form.mesesFloracao.includes(mes)} onCheckedChange={() => toggleMonth("mesesFloracao", mes)} />
                      {mes}
                    </label>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Meses de Frutificação */}
          <div>
            <Label className="text-sm font-semibold">Meses de Frutificação</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full mt-1 justify-between font-normal text-left h-10 truncate">
                  <span className="truncate">{monthsLabel(form.mesesFrutificacao)}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[--radix-popover-trigger-width] p-2" align="start">
                <div className="grid grid-cols-2 gap-1">
                  {MESES.map((mes) => (
                    <label key={mes} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted cursor-pointer text-sm">
                      <Checkbox checked={form.mesesFrutificacao.includes(mes)} onCheckedChange={() => toggleMonth("mesesFrutificacao", mes)} />
                      {mes}
                    </label>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-center px-6 py-4 shrink-0">
          <Button
            className="px-12 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
            onClick={handleSave}
            disabled={createEspecie.isPending}
          >
            {createEspecie.isPending ? "Salvando..." : "Criar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

