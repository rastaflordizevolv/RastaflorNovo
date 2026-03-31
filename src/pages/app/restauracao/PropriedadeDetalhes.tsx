import { useState } from "react";
import { useParams } from "react-router-dom";
import { MobileHeader } from "@/components/app/MobileHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import {
  MapPin,
  Camera,
  ClipboardList,
  Sprout,
  Circle,
  User,
  Calendar,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

/* ── Mock Data ─────────────────────────────────────────── */

interface IPropriedade {
  id: string;
  nome: string;
  municipio: string;
  estado: string;
  area_total: number;
  area_disponivel: number;
  proprietarios: number;
}

const mockPropriedades: Record<string, IPropriedade> = {
  "1": { id: "1", nome: "Fazenda São José", municipio: "Paraíba do Sul", estado: "RJ", area_total: 150, area_disponivel: 80, proprietarios: 2 },
  "2": { id: "2", nome: "Sítio Boa Vista", municipio: "Valença", estado: "RJ", area_total: 95, area_disponivel: 60, proprietarios: 1 },
  "3": { id: "3", nome: "Fazenda Santa Maria", municipio: "Barra do Piraí", estado: "RJ", area_total: 200, area_disponivel: 120, proprietarios: 3 },
  "4": { id: "4", nome: "Chácara Ipê Amarelo", municipio: "Vassouras", estado: "RJ", area_total: 45, area_disponivel: 30, proprietarios: 1 },
};

interface IAtividadeRecente {
  id: string;
  tipo: "Plantio" | "Monitoramento" | "Manutenção" | "Visita";
  descricao: string;
  data: string;
  responsavel: string;
}

const mockAtividades: IAtividadeRecente[] = [
  { id: "1", tipo: "Plantio", descricao: "Plantio de 200 mudas de Ipê-Amarelo", data: "28/02/2026", responsavel: "Carlos Silva" },
  { id: "2", tipo: "Monitoramento", descricao: "Avaliação de crescimento Q1", data: "25/02/2026", responsavel: "Ana Souza" },
  { id: "3", tipo: "Manutenção", descricao: "Roçada da área B2", data: "20/02/2026", responsavel: "João Lima" },
  { id: "4", tipo: "Visita", descricao: "Visita técnica com financiador", data: "15/02/2026", responsavel: "Carlos Silva" },
];

const tipoColor: Record<string, string> = {
  Plantio: "text-[#016630]",
  Monitoramento: "text-[#193CB8]",
  Manutenção: "text-[#6E11B0]",
  Visita: "text-[#777777]",
};

const tipoBadgeBg: Record<string, string> = {
  Plantio: "bg-[#DBFCE7] text-[#016630]",
  Monitoramento: "bg-[#DBEAFE] text-[#193CB8]",
  Manutenção: "bg-[#F3E8FF] text-[#6E11B0]",
  Visita: "bg-[#F3F4F6] text-[#777777]",
};

/* ── Component ─────────────────────────────────────────── */

export default function AppRestauracaoPropriedadeDetalhes() {
  const { id } = useParams();
  const prop = mockPropriedades[id || "1"];

  const [atividadeOpen, setAtividadeOpen] = useState(false);
  const [plantioOpen, setPlantioOpen] = useState(false);

  // Atividade form
  const [atTipo, setAtTipo] = useState("");
  const [atData, setAtData] = useState("");
  const [atArea, setAtArea] = useState("");
  const [atDesc, setAtDesc] = useState("");

  // Plantio form
  const [plEspecie, setPlEspecie] = useState("");
  const [plQtd, setPlQtd] = useState("");
  const [plData, setPlData] = useState("");

  const handleSalvarAtividade = () => {
    if (!atTipo) {
      toast({ title: "Erro", description: "Selecione o tipo de atividade.", variant: "destructive" });
      return;
    }
    toast({ title: "Atividade registrada", description: "Registro salvo com sucesso." });
    setAtTipo(""); setAtData(""); setAtArea(""); setAtDesc("");
    setAtividadeOpen(false);
  };

  const handleSalvarPlantio = () => {
    if (!plEspecie) {
      toast({ title: "Erro", description: "Informe a espécie.", variant: "destructive" });
      return;
    }
    toast({ title: "Plantio registrado", description: "Registro salvo com sucesso." });
    setPlEspecie(""); setPlQtd(""); setPlData("");
    setPlantioOpen(false);
  };

  if (!prop) {
    return (
      <>
        <MobileHeader title="Detalhes" backTo="/app/restauracao/propriedades" />
        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
          Propriedade não encontrada.
        </div>
      </>
    );
  }

  return (
    <>
      <MobileHeader title="Detalhes" backTo="/app/restauracao/propriedades" />

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-32 space-y-5">
        {/* ── Resumo ── */}
        <Card className="p-5 space-y-2">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-card-foreground">{prop.nome}</h2>
              <p className="text-sm text-muted-foreground">{prop.municipio} - {prop.estado}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-[10px] text-muted-foreground">Área Total</p>
              <p className="text-base font-bold text-card-foreground">{prop.area_total} ha</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-[10px] text-muted-foreground">Disponível</p>
              <p className="text-base font-bold text-card-foreground">{prop.area_disponivel} ha</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-[10px] text-muted-foreground">Proprietários</p>
              <p className="text-base font-bold text-card-foreground">{prop.proprietarios}</p>
            </div>
          </div>
        </Card>

        {/* ── Ações Principais ── */}
        <div className="grid grid-cols-3 gap-3">
          {/* TODO: Integrar Câmera Capacitor */}
          <button
            onClick={() => toast({ title: "Em breve", description: "Funcionalidade de câmera será integrada via Capacitor." })}
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-card border border-border hover:shadow-md active:scale-95 transition-all duration-200"
          >
            <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center">
              <Camera className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs font-medium text-card-foreground text-center leading-tight">Adicionar Foto</span>
          </button>

          <button
            onClick={() => setAtividadeOpen(true)}
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-card border border-border hover:shadow-md active:scale-95 transition-all duration-200"
          >
            <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs font-medium text-card-foreground text-center leading-tight">Registrar Atividade</span>
          </button>

          <button
            onClick={() => setPlantioOpen(true)}
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-card border border-border hover:shadow-md active:scale-95 transition-all duration-200"
          >
            <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center">
              <Sprout className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs font-medium text-card-foreground text-center leading-tight">Registrar Plantio</span>
          </button>
        </div>

        {/* ── Atividades Recentes (Timeline) ── */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Atividades Recentes</h3>

          <div className="relative pl-5 space-y-0">
            {/* Timeline line */}
            <div className="absolute left-[7px] top-2 bottom-2 w-px bg-border" />

            {mockAtividades.map((at) => (
              <div key={at.id} className="relative pb-5 last:pb-0">
                {/* Dot */}
                <Circle
                  className={`absolute -left-5 top-1 w-[14px] h-[14px] fill-current ${tipoColor[at.tipo]}`}
                  strokeWidth={0}
                />

                <Card className="p-3 ml-1 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Badge className={`text-[10px] px-2 py-0.5 font-medium border-0 ${tipoBadgeBg[at.tipo]}`}>
                      {at.tipo}
                    </Badge>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {at.data}
                    </div>
                  </div>
                  <p className="text-sm text-card-foreground">{at.descricao}</p>
                  <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <User className="w-3 h-3" />
                    {at.responsavel}
                  </div>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Drawer: Registrar Atividade ── */}
      <Drawer open={atividadeOpen} onOpenChange={setAtividadeOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Registrar Atividade</DrawerTitle>
            <DrawerDescription>Registre uma atividade realizada no campo</DrawerDescription>
          </DrawerHeader>
          <div className="px-4 pb-2 space-y-4">
            <div className="space-y-2">
              <Label>Tipo de Atividade</Label>
              <Select value={atTipo} onValueChange={setAtTipo}>
                <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Plantio">Plantio</SelectItem>
                  <SelectItem value="Monitoramento">Monitoramento</SelectItem>
                  <SelectItem value="Manutenção">Manutenção</SelectItem>
                  <SelectItem value="Visita">Visita Técnica</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Data</Label>
              <Input type="date" value={atData} onChange={(e) => setAtData(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Nome da Área</Label>
              <Input placeholder="Ex: Área B2" value={atArea} onChange={(e) => setAtArea(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea placeholder="Descreva a atividade..." value={atDesc} onChange={(e) => setAtDesc(e.target.value)} rows={3} />
            </div>
          </div>
          <DrawerFooter>
            <Button onClick={handleSalvarAtividade} className="w-full bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white">
              Salvar
            </Button>
            <DrawerClose asChild>
              <Button variant="outline" className="w-full">Cancelar</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* ── Drawer: Registrar Plantio ── */}
      <Drawer open={plantioOpen} onOpenChange={setPlantioOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Registrar Plantio</DrawerTitle>
            <DrawerDescription>Registre um plantio realizado na propriedade</DrawerDescription>
          </DrawerHeader>
          <div className="px-4 pb-2 space-y-4">
            <div className="space-y-2">
              <Label>Espécie</Label>
              <Select value={plEspecie} onValueChange={setPlEspecie}>
                <SelectTrigger><SelectValue placeholder="Selecione a espécie..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ipê-Amarelo">Ipê-Amarelo</SelectItem>
                  <SelectItem value="Jatobá">Jatobá</SelectItem>
                  <SelectItem value="Pau-Brasil">Pau-Brasil</SelectItem>
                  <SelectItem value="Cedro-Rosa">Cedro-Rosa</SelectItem>
                  <SelectItem value="Aroeira">Aroeira</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Quantidade de Mudas</Label>
              <Input type="number" placeholder="0" value={plQtd} onChange={(e) => setPlQtd(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Data do Plantio</Label>
              <Input type="date" value={plData} onChange={(e) => setPlData(e.target.value)} />
            </div>
          </div>
          <DrawerFooter>
            <Button onClick={handleSalvarPlantio} className="w-full bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white">
              Salvar
            </Button>
            <DrawerClose asChild>
              <Button variant="outline" className="w-full">Cancelar</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
