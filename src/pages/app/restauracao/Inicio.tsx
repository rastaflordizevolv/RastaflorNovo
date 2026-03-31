import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";
import {
  Plus,
  CalendarDays,
  MapPin,
  Clock,
  User,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";

interface Tarefa {
  id: number;
  titulo: string;
  descricao: string;
  projeto: string;
  local: string;
  responsavel: string;
  prioridade: "Alta" | "Média" | "Baixa";
  status: "Pendente" | "Atrasada" | "Em Andamento" | "Concluída";
  prazo: string;
  concluida: boolean;
}

const mockTarefas: Tarefa[] = [
  {
    id: 1,
    titulo: "Visitar Fazenda Esperança",
    descricao: "Realizar vistoria na área de plantio e verificar estado das mudas plantadas na última semana.",
    projeto: "Restauração Mata Atlântica",
    local: "Fazenda Esperança, Zona Rural",
    responsavel: "Carlos Silva",
    prioridade: "Alta",
    status: "Pendente",
    prazo: "03/03/2026",
    concluida: false,
  },
  {
    id: 2,
    titulo: "Registrar plantio de Ipês",
    descricao: "Documentar o plantio de 200 mudas de Ipê-amarelo na área de restauração B.",
    projeto: "Corredor Ecológico Sul",
    local: "Sítio Verde",
    responsavel: "Carlos Silva",
    prioridade: "Média",
    status: "Pendente",
    prazo: "03/03/2026",
    concluida: false,
  },
  {
    id: 3,
    titulo: "Enviar relatório mensal",
    descricao: "Consolidar dados de campo e enviar relatório ao financiador do projeto.",
    projeto: "Restauração Mata Atlântica",
    local: "Escritório",
    responsavel: "Carlos Silva",
    prioridade: "Alta",
    status: "Atrasada",
    prazo: "01/03/2026",
    concluida: false,
  },
  {
    id: 4,
    titulo: "Verificar cerca da área C",
    descricao: "Checar se a cerca de isolamento da área C está intacta para proteção contra gado.",
    projeto: "Corredor Ecológico Sul",
    local: "Fazenda Boa Vista — Área C",
    responsavel: "Carlos Silva",
    prioridade: "Baixa",
    status: "Em Andamento",
    prazo: "05/03/2026",
    concluida: false,
  },
  {
    id: 5,
    titulo: "Coletar dados de monitoramento",
    descricao: "Medir crescimento das mudas na parcela 12 e registrar no sistema.",
    projeto: "Restauração Mata Atlântica",
    local: "Reserva Alto da Serra — Parcela 12",
    responsavel: "Carlos Silva",
    prioridade: "Média",
    status: "Concluída",
    prazo: "02/03/2026",
    concluida: true,
  },
];

const statusStyles: Record<string, string> = {
  Pendente: "bg-[#FEF9C2] text-[#1A1A1A] hover:bg-[#FEF9C2]",
  Atrasada: "bg-[#FFE2E2] text-[#E7000B] hover:bg-[#FFE2E2]",
  "Em Andamento": "bg-[#DBFCE7] text-[#016630] hover:bg-[#DBFCE7]",
  Concluída: "bg-[#F3F4F6] text-[#777777] hover:bg-[#F3F4F6]",
};

const prioridadeStyles: Record<string, string> = {
  Alta: "text-[#E7000B]",
  Média: "text-[#1A1A1A] dark:text-white",
  Baixa: "text-[#016630]",
};

const today = new Date().toLocaleDateString("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
const capitalizedToday = today.charAt(0).toUpperCase() + today.slice(1);

export default function AppRestauracaoInicio() {
  const [tarefas, setTarefas] = useState<Tarefa[]>(mockTarefas);
  const [selectedTarefa, setSelectedTarefa] = useState<Tarefa | null>(null);
  const [detalhesOpen, setDetalhesOpen] = useState(false);
  const [novaOpen, setNovaOpen] = useState(false);
  const [novaTarefa, setNovaTarefa] = useState({ titulo: "", prazo: "", descricao: "" });

  const toggleConcluida = (id: number) => {
    setTarefas((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, concluida: !t.concluida, status: !t.concluida ? "Concluída" : "Pendente" as Tarefa["status"] }
          : t
      )
    );
  };

  const openDetalhes = (tarefa: Tarefa) => {
    setSelectedTarefa(tarefa);
    setDetalhesOpen(true);
  };

  const handleNovaTarefa = () => {
    if (!novaTarefa.titulo.trim()) return;
    const nova: Tarefa = {
      id: Date.now(),
      titulo: novaTarefa.titulo,
      descricao: novaTarefa.descricao,
      projeto: "Novo Projeto",
      local: "A definir",
      responsavel: "Carlos Silva",
      prioridade: "Média",
      status: "Pendente",
      prazo: novaTarefa.prazo || "—",
      concluida: false,
    };
    setTarefas((prev) => [nova, ...prev]);
    setNovaTarefa({ titulo: "", prazo: "", descricao: "" });
    setNovaOpen(false);
  };

  const pendentes = tarefas.filter((t) => !t.concluida).length;

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-[#121212]">
      {/* Header */}
      <header
        className="bg-[#0F3D26] text-white px-5 pb-5 pt-4 shrink-0"
        style={{ paddingTop: "calc(env(safe-area-inset-top) + 16px)" }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-sm">Olá,</p>
            <h1 className="text-xl font-bold tracking-tight">Carlos Silva 👋</h1>
          </div>
          <ThemeToggle />
        </div>
        <div className="flex items-center gap-2 mt-3 text-white/70 text-xs">
          <CalendarDays className="w-3.5 h-3.5" />
          <span>{capitalizedToday}</span>
        </div>
      </header>

      {/* Summary */}
      <div className="px-5 pt-5 pb-2">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-foreground">
            Tarefas do Dia
          </h2>
          <Badge className="bg-[#0F3D26]/10 text-[#0F3D26] dark:bg-[#0F3D26]/30 dark:text-[#4ADE80] hover:bg-[#0F3D26]/10 text-xs">
            {pendentes} pendente{pendentes !== 1 ? "s" : ""}
          </Badge>
        </div>
      </div>

      {/* Task List */}
      <div className="px-5 space-y-3 pb-32">
        {tarefas.map((tarefa) => (
          <Card
            key={tarefa.id}
            className={`p-4 bg-card dark:bg-[#1E2621] border-border dark:border-white/10 transition-all duration-300 hover:shadow-md active:scale-[0.98] ${
              tarefa.concluida ? "opacity-60" : ""
            }`}
          >
            <div className="flex items-start gap-3">
              {/* Checkbox */}
              <div className="pt-0.5">
                <Checkbox
                  checked={tarefa.concluida}
                  onCheckedChange={() => toggleConcluida(tarefa.id)}
                  className="w-6 h-6 rounded-full border-2 border-[#0F3D26] data-[state=checked]:bg-[#0F3D26] data-[state=checked]:text-white"
                />
              </div>

              {/* Content — clickable for details */}
              <button
                onClick={() => openDetalhes(tarefa)}
                className="flex-1 min-w-0 text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3
                    className={`text-sm font-semibold text-foreground leading-tight ${
                      tarefa.concluida ? "line-through" : ""
                    }`}
                  >
                    {tarefa.titulo}
                  </h3>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                </div>

                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <Badge className={statusStyles[tarefa.status] + " text-[10px] px-2 py-0.5"}>
                    {tarefa.status === "Atrasada" && <AlertTriangle className="w-3 h-3 mr-1" />}
                    {tarefa.status === "Concluída" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                    {tarefa.status}
                  </Badge>
                  <span className={`text-[10px] font-semibold ${prioridadeStyles[tarefa.prioridade]}`}>
                    • {tarefa.prioridade}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>Prazo: {tarefa.prazo}</span>
                </div>
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* FAB */}
      <button
        onClick={() => setNovaOpen(true)}
        className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-[#0F3D26] text-white shadow-lg flex items-center justify-center hover:bg-[#0F3D26]/90 transition-all duration-300 hover:scale-110 z-40 active:scale-95"
        aria-label="Nova Tarefa"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Detalhes Drawer */}
      <Drawer open={detalhesOpen} onOpenChange={setDetalhesOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{selectedTarefa?.titulo}</DrawerTitle>
            <DrawerDescription>Detalhes da tarefa</DrawerDescription>
          </DrawerHeader>
          {selectedTarefa && (
            <div className="px-4 pb-6 space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className={statusStyles[selectedTarefa.status] + " text-xs"}>
                  {selectedTarefa.status}
                </Badge>
                <span className={`text-xs font-semibold ${prioridadeStyles[selectedTarefa.prioridade]}`}>
                  Prioridade: {selectedTarefa.prioridade}
                </span>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                {selectedTarefa.descricao}
              </p>

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4 shrink-0 text-[#0F3D26]" />
                  <span>{selectedTarefa.local}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CalendarDays className="w-4 h-4 shrink-0 text-[#0F3D26]" />
                  <span>Prazo: {selectedTarefa.prazo}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="w-4 h-4 shrink-0 text-[#0F3D26]" />
                  <span>{selectedTarefa.responsavel}</span>
                </div>
              </div>

              <div className="rounded-lg bg-muted dark:bg-[#121212] p-3">
                <p className="text-xs text-muted-foreground">Projeto</p>
                <p className="text-sm font-medium text-foreground mt-0.5">{selectedTarefa.projeto}</p>
              </div>

              <Button
                className="w-full h-12 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white text-sm font-semibold rounded-xl"
                onClick={() => {
                  toggleConcluida(selectedTarefa.id);
                  setDetalhesOpen(false);
                }}
              >
                {selectedTarefa.concluida ? "Reabrir Tarefa" : "Iniciar Atividade"}
              </Button>
            </div>
          )}
        </DrawerContent>
      </Drawer>

      {/* Nova Tarefa Drawer */}
      <Drawer open={novaOpen} onOpenChange={setNovaOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Nova Tarefa</DrawerTitle>
            <DrawerDescription>Adicione uma tarefa rápida</DrawerDescription>
          </DrawerHeader>
          <div className="px-4 pb-6 space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Título *</Label>
              <Input
                placeholder="Ex: Visitar área de plantio"
                value={novaTarefa.titulo}
                onChange={(e) => setNovaTarefa({ ...novaTarefa, titulo: e.target.value })}
                className="h-12 rounded-xl bg-card dark:bg-[#121212] border-border dark:border-white/10"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Prazo</Label>
              <Input
                type="date"
                value={novaTarefa.prazo}
                onChange={(e) => setNovaTarefa({ ...novaTarefa, prazo: e.target.value })}
                className="h-12 rounded-xl bg-card dark:bg-[#121212] border-border dark:border-white/10"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Descrição</Label>
              <Textarea
                placeholder="Descreva a atividade..."
                value={novaTarefa.descricao}
                onChange={(e) => setNovaTarefa({ ...novaTarefa, descricao: e.target.value })}
                className="min-h-[100px] rounded-xl bg-card dark:bg-[#121212] border-border dark:border-white/10"
              />
            </div>
            <Button
              onClick={handleNovaTarefa}
              disabled={!novaTarefa.titulo.trim()}
              className="w-full h-12 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white text-sm font-semibold rounded-xl"
            >
              Criar Tarefa
            </Button>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
