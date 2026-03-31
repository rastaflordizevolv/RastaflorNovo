import { useState } from "react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { X } from "lucide-react";
import { useCreateMonitoramento, useMatrizes, useEquipeMembros, usePropriedades } from "@/hooks/useColetaData";

export interface MonitoramentoData {
  id: number;
  propriedade: string;
  areaPropriedade: string;
  matrizLocal: string;
  dataMonitoramento: string;
  responsavel: string;
  estagios: string[];
  observacoes?: string;
}

interface NovoMonitoramentoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  monitoramento?: MonitoramentoData | null;
  onSave?: (data: MonitoramentoData) => void;
}

const estagioOptions = [
  "Vegetativo",
  "Floração",
  "Frutificação",
  "Fruto Verde",
  "Fruto Maduro",
  "Dispersão",
];

const estagioColors: Record<string, string> = {
  Vegetativo: "bg-[#DBFCE7] text-[#016630]",
  Floração: "bg-[#FEF9C2] text-[#92400E]",
  Frutificação: "bg-[#FEF9C2] text-[#92400E]",
  "Fruto Verde": "bg-[#DBFCE7] text-[#016630]",
  "Fruto Maduro": "bg-[#FFE2E2] text-[#E7000B]",
  Dispersão: "bg-[#F3E8FF] text-[#6E11B0]",
};

export function NovoMonitoramentoModal({
  open,
  onOpenChange,
  monitoramento,
  onSave,
}: NovoMonitoramentoModalProps) {
  const isEdit = !!monitoramento;
  const [tipoMatriz, setTipoMatriz] = useState<"isolada" | "local">("isolada");
  const [matrizId, setMatrizId] = useState("");
  const [propriedadeId, setPropriedadeId] = useState("");
  const [areaColeta, setAreaColeta] = useState("");
  const [data, setData] = useState(monitoramento?.dataMonitoramento || new Date().toISOString().split("T")[0]);
  const [responsavelId, setResponsavelId] = useState("");
  const [estagios, setEstagios] = useState<string[]>(monitoramento?.estagios || []);
  const [observacoes, setObservacoes] = useState(monitoramento?.observacoes || "");
  const [estagiosOpen, setEstagiosOpen] = useState(false);

  const createMonitoramento = useCreateMonitoramento();
  const { data: matrizes = [] } = useMatrizes();
  const { data: equipe = [] } = useEquipeMembros();
  const { data: propriedades = [] } = usePropriedades();

  const toggleEstagio = (e: string) => {
    setEstagios((prev) =>
      prev.includes(e) ? prev.filter((x) => x !== e) : [...prev, e]
    );
  };

  // Get areas from selected propriedade
  const selectedProp = propriedades.find((p: any) => p.id === propriedadeId);
  const areasAssociadas = selectedProp?.areas_associadas
    ? selectedProp.areas_associadas.split(",").map((a: string) => a.trim()).filter(Boolean)
    : [];

  // Filter matrizes by propriedade when "local" is selected
  const filteredMatrizes = tipoMatriz === "local" && propriedadeId
    ? matrizes.filter((m: any) => m.propriedade_id === propriedadeId)
    : matrizes;

  const handleSave = () => {
    const selectedMatrizId = tipoMatriz === "isolada" ? matrizId : matrizId;
    if (!selectedMatrizId || !data) return;
    createMonitoramento.mutate(
      {
        matriz_id: selectedMatrizId,
        data_monitoramento: data,
        responsavel_id: responsavelId || undefined,
        estagios: estagios.length > 0 ? estagios : undefined,
        observacoes: observacoes || undefined,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          setMatrizId("");
          setPropriedadeId("");
          setAreaColeta("");
          setData(new Date().toISOString().split("T")[0]);
          setResponsavelId("");
          setEstagios([]);
          setObservacoes("");
          setTipoMatriz("isolada");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px] p-0 gap-0 bg-card [&>button]:hidden max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <h2 className="text-lg font-bold text-foreground">Cadastro de monitoramento</h2>
          <button onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6 space-y-5">
          {/* Matriz radio */}
          <div>
            <Label className="font-semibold text-foreground">
              Matriz <span className="text-[#E7000B]">*</span>
            </Label>
            <RadioGroup
              value={tipoMatriz}
              onValueChange={(v) => {
                setTipoMatriz(v as "isolada" | "local");
                setMatrizId("");
                setPropriedadeId("");
                setAreaColeta("");
              }}
              className="mt-2 space-y-1"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="isolada" id="tipo-isolada" />
                <Label htmlFor="tipo-isolada" className="text-sm text-foreground font-normal cursor-pointer">
                  Selecionar uma Matriz isolada.
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="local" id="tipo-local" />
                <Label htmlFor="tipo-local" className="text-sm text-foreground font-normal cursor-pointer">
                  Selecionar um Local de Coleta.
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Conditional fields based on tipo */}
          {tipoMatriz === "isolada" ? (
            <div>
              <Label className="font-semibold text-foreground">
                Selecione a Matriz <span className="text-[#E7000B]">*</span>
              </Label>
              <Select value={matrizId} onValueChange={setMatrizId}>
                <SelectTrigger className="mt-1 border-border">
                  <SelectValue placeholder="Selecione a matriz" />
                </SelectTrigger>
                <SelectContent>
                  {matrizes.map((m: any) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.num_identificacao} {m.especies?.nome_popular ? `- ${m.especies.nome_popular}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="font-semibold text-foreground">
                    Propriedade <span className="text-[#E7000B]">*</span>
                  </Label>
                  <Select value={propriedadeId} onValueChange={(v) => { setPropriedadeId(v); setAreaColeta(""); setMatrizId(""); }}>
                    <SelectTrigger className="mt-1 border-border">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {propriedades.map((p: any) => (
                        <SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="font-semibold text-foreground">Área de coleta</Label>
                  <Select value={areaColeta} onValueChange={setAreaColeta}>
                    <SelectTrigger className="mt-1 border-border">
                      <SelectValue placeholder="" />
                    </SelectTrigger>
                    <SelectContent>
                      {areasAssociadas.length > 0 ? (
                        areasAssociadas.map((a: string) => (
                          <SelectItem key={a} value={a}>{a}</SelectItem>
                        ))
                      ) : (
                        <SelectItem value="__none" disabled>Nenhuma área</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label className="font-semibold text-foreground">
                  Selecione a Matriz <span className="text-[#E7000B]">*</span>
                </Label>
                <Select value={matrizId} onValueChange={setMatrizId}>
                  <SelectTrigger className="mt-1 border-border">
                    <SelectValue placeholder="Selecione a matriz" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredMatrizes.map((m: any) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.num_identificacao} {m.especies?.nome_popular ? `- ${m.especies.nome_popular}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {/* Responsável */}
          <div>
            <Label className="font-semibold text-foreground">Responsável</Label>
            <Select value={responsavelId} onValueChange={setResponsavelId}>
              <SelectTrigger className="mt-1 border-border">
                <SelectValue placeholder="Responsável" />
              </SelectTrigger>
              <SelectContent>
                {equipe.map((m: any) => (
                  <SelectItem key={m.id} value={m.id}>{m.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Data */}
          <div>
            <Label className="font-semibold text-foreground">Data do monitoramento</Label>
            <Input
              type="date"
              value={data}
              onChange={(e) => setData(e.target.value)}
              className="mt-1 border-border w-48"
            />
          </div>

          {/* Estágios */}
          <div>
            <Label className="font-semibold text-foreground">Estágio(s) observado(s):</Label>
            <div
              onClick={() => setEstagiosOpen(!estagiosOpen)}
              className="mt-1 border border-border rounded-md px-3 py-2 text-sm cursor-pointer text-muted-foreground hover:border-foreground/30 transition-colors"
            >
              {estagios.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {estagios.map((e) => (
                    <span key={e} className={`px-2 py-0.5 rounded-full text-xs font-medium ${estagioColors[e] || "bg-muted text-foreground"}`}>
                      {e}
                    </span>
                  ))}
                </div>
              ) : (
                "Clique aqui para escolher"
              )}
            </div>
            {estagiosOpen && (
              <div className="flex flex-wrap gap-2 mt-2 p-3 border border-border rounded-md bg-muted/30">
                {estagioOptions.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => toggleEstagio(e)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all duration-200 ${
                      estagios.includes(e)
                        ? estagioColors[e] + " border-transparent"
                        : "bg-card border-border text-muted-foreground hover:border-foreground/30"
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Observações */}
          <div>
            <Label className="font-semibold text-foreground">Observações</Label>
            <Textarea
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Digite aqui"
              className="mt-1 border-border min-h-[80px]"
            />
          </div>

          {/* Footer */}
          <div className="flex justify-end pt-2">
            <Button
              className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white px-8"
              onClick={handleSave}
              disabled={createMonitoramento.isPending}
            >
              {createMonitoramento.isPending ? "Salvando..." : "Criar"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
