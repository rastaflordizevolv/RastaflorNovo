import { useState, useEffect } from "react";
import { X } from "lucide-react";
import {
  Dialog, DialogContent, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const tiposArea = [
  "APP (Área de Preservação Permanente)",
  "RL (Reserva Legal)",
  "Compensação Ambiental",
  "Restauração Voluntária",
];

const tiposTerreno = [
  "Plano",
  "Ondulado",
  "Montanhoso",
  "Íngreme",
];

const niveis = ["Ausente", "Baixa", "Média", "Alta"];

const faceTerreno = [
  "Norte", "Sul", "Leste", "Oeste",
  "Nordeste", "Noroeste", "Sudeste", "Sudoeste",
];

const profundidadeSolo = [
  "Raso (< 50cm)",
  "Médio (50-100cm)",
  "Profundo (> 100cm)",
];

interface AdicionarAreaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nomePropriedade?: string;
  areaData?: { nome: string; tamanho: string; tipo: string };
  onSave?: (area: { nome: string; tamanho: string; tipo: string }) => void;
}

export function AdicionarAreaModal({ open, onOpenChange, nomePropriedade, areaData, onSave }: AdicionarAreaModalProps) {
  const [nome, setNome] = useState(areaData?.nome || "");
  const [tamanho, setTamanho] = useState(areaData?.tamanho || "");
  const [tipo, setTipo] = useState(areaData?.tipo || "");

  useEffect(() => {
    if (open) {
      setNome(areaData?.nome || "");
      setTamanho(areaData?.tamanho || "");
      setTipo(areaData?.tipo || "");
    }
  }, [open, areaData]);

  const handleSave = () => {
    onSave?.({ nome, tamanho, tipo });
    onOpenChange(false);
  };

  const isEditing = !!areaData;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-card p-0 gap-0 [&>button:last-child]:hidden">
        <div className="px-6 pt-6 pb-2 flex items-start justify-between">
          <div>
            <DialogTitle className="text-lg font-semibold text-foreground">Adicionar Área de Restauração</DialogTitle>
            {nomePropriedade && (
              <p className="text-sm text-muted-foreground mt-0.5">{nomePropriedade}</p>
            )}
            <DialogDescription className="sr-only">Formulário para adicionar área de restauração</DialogDescription>
          </div>
          <button onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Nome da área *</Label>
              <Input placeholder="Ex: Área Norte" value={nome} onChange={(e) => setNome(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Distância do fragmento florestal (metros)</Label>
              <Input placeholder="Ex: 500" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Tipo de Área *</Label>
              <Select value={tipo} onValueChange={setTipo}>
                <SelectTrigger><SelectValue placeholder="Selecione o tipo" /></SelectTrigger>
                <SelectContent>
                  {tiposArea.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Tipo de terreno</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Selecione o tipo" /></SelectTrigger>
                <SelectContent>
                  {tiposTerreno.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Tamanho da área (hectares) *</Label>
              <Input placeholder="Ex: 25.5" value={tamanho} onChange={(e) => setTamanho(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Declividade (%)</Label>
              <Input placeholder="Ex: 15.5" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Profundidade do solo</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {profundidadeSolo.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Degradação</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Selecione o nível" /></SelectTrigger>
                <SelectContent>
                  {niveis.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Compactação</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Selecione o nível" /></SelectTrigger>
                <SelectContent>
                  {niveis.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Presença de espécies exóticas e invasoras</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {niveis.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Presença de formigas e cupins</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {niveis.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Altitude (metros)</Label>
              <Input placeholder="Ex: 450" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Face do terreno</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {faceTerreno.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Latitude</Label>
              <Input placeholder="Ex: -22.1234" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Longitude</Label>
              <Input placeholder="Ex: -43.5678" />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white" onClick={handleSave}>
              {isEditing ? "Salvar Alterações" : "Adicionar Área"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
