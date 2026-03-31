import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Plus, TreePine, Flower2, MapPin, CalendarDays } from "lucide-react";

const currentMonth = new Date().toLocaleString("pt-BR", { month: "long" });
const capitalizedMonth = currentMonth.charAt(0).toUpperCase() + currentMonth.slice(1);

interface FrutificacaoItem {
  id: number;
  nomePopular: string;
  nomeCientifico: string;
  fenologia: string;
  local: string;
  qtd?: number;
}

const mockEspecies: FrutificacaoItem[] = [
  { id: 1, nomePopular: "Ipê-amarelo", nomeCientifico: "Handroanthus chrysotrichus", fenologia: "Frutificando", local: "Fazenda Santa Rita", qtd: 12 },
  { id: 2, nomePopular: "Pau-brasil", nomeCientifico: "Paubrasilia echinata", fenologia: "Frutificando", local: "Fazenda Boa Vista", qtd: 8 },
  { id: 3, nomePopular: "Jatobá", nomeCientifico: "Hymenaea courbaril", fenologia: "Início de Frutificação", local: "Sítio Verde", qtd: 5 },
  { id: 4, nomePopular: "Cedro", nomeCientifico: "Cedrela fissilis", fenologia: "Frutificando", local: "Reserva Alto da Serra", qtd: 3 },
  { id: 5, nomePopular: "Araucária", nomeCientifico: "Araucaria angustifolia", fenologia: "Início de Frutificação", local: "Fazenda Santa Rita", qtd: 7 },
];

const mockMatrizes: FrutificacaoItem[] = [
  { id: 1, nomePopular: "Ipê-amarelo", nomeCientifico: "Handroanthus chrysotrichus", fenologia: "Frutificando", local: "Fazenda Santa Rita — Matriz 001", qtd: 1 },
  { id: 2, nomePopular: "Ipê-amarelo", nomeCientifico: "Handroanthus chrysotrichus", fenologia: "Frutificando", local: "Fazenda Santa Rita — Matriz 002", qtd: 1 },
  { id: 3, nomePopular: "Pau-brasil", nomeCientifico: "Paubrasilia echinata", fenologia: "Frutificando", local: "Fazenda Boa Vista — Matriz 003", qtd: 1 },
  { id: 4, nomePopular: "Jatobá", nomeCientifico: "Hymenaea courbaril", fenologia: "Início de Frutificação", local: "Sítio Verde — Matriz 005", qtd: 1 },
  { id: 5, nomePopular: "Cedro", nomeCientifico: "Cedrela fissilis", fenologia: "Frutificando", local: "Reserva Alto da Serra — Matriz 008", qtd: 1 },
  { id: 6, nomePopular: "Araucária", nomeCientifico: "Araucaria angustifolia", fenologia: "Início de Frutificação", local: "Fazenda Santa Rita — Matriz 010", qtd: 1 },
];

const fenologiaStyles: Record<string, string> = {
  "Frutificando": "bg-[#DBFCE7] text-[#016630] hover:bg-[#DBFCE7]",
  "Início de Frutificação": "bg-[#FEF9C2] text-[#1A1A1A] hover:bg-[#FEF9C2]",
};

function FrutificacaoCard({ item, icon }: { item: FrutificacaoItem; icon: React.ReactNode }) {
  return (
    <Card className="p-4 bg-card dark:bg-[#1E2621] border-border dark:border-white/10 transition-all duration-300 hover:shadow-md active:scale-[0.98]">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-[#0F3D26]/10 dark:bg-[#0F3D26]/30 flex items-center justify-center shrink-0 mt-0.5">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-foreground truncate">{item.nomePopular}</h3>
              <p className="text-xs text-muted-foreground italic truncate mt-0.5">{item.nomeCientifico}</p>
            </div>
            <Badge className={fenologiaStyles[item.fenologia] + " shrink-0 text-[10px]"}>
              {item.fenologia}
            </Badge>
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{item.local}</span>
          </div>
          {item.qtd && item.qtd > 1 && (
            <p className="text-xs text-[#016630] font-medium mt-1.5">
              {item.qtd} indivíduos registrados
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

export default function AppInicio() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("especies");

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-[#121212]">
      {/* Header with greeting */}
      <header
        className="bg-[#0F3D26] text-white px-5 pb-5 pt-4 shrink-0"
        style={{ paddingTop: "calc(env(safe-area-inset-top) + 16px)" }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-sm">Olá,</p>
            <h1 className="text-xl font-bold tracking-tight">João Paulo 👋</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Section title + Tabs */}
      <div className="px-5 pt-5 pb-2">
        <div className="flex items-center gap-2 mb-4">
          <CalendarDays className="w-5 h-5 text-[#016630]" />
          <h2 className="text-base font-semibold text-foreground">
            Frutos de {capitalizedMonth}
          </h2>
        </div>

        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="w-full grid grid-cols-2 h-11 bg-muted dark:bg-[#1E2621]">
            <TabsTrigger
              value="especies"
              className="data-[state=active]:bg-[#0F3D26] data-[state=active]:text-white text-sm font-medium rounded-md transition-all"
            >
              <Flower2 className="w-4 h-4 mr-1.5" />
              Espécies ({mockEspecies.length})
            </TabsTrigger>
            <TabsTrigger
              value="matrizes"
              className="data-[state=active]:bg-[#0F3D26] data-[state=active]:text-white text-sm font-medium rounded-md transition-all"
            >
              <TreePine className="w-4 h-4 mr-1.5" />
              Matrizes ({mockMatrizes.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="especies" className="mt-4">
            <div className="space-y-3 pb-24">
              {mockEspecies.map((item) => (
                <FrutificacaoCard
                  key={item.id}
                  item={item}
                  icon={<Flower2 className="w-5 h-5 text-[#016630]" />}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="matrizes" className="mt-4">
            <div className="space-y-3 pb-24">
              {mockMatrizes.map((item) => (
                <FrutificacaoCard
                  key={item.id}
                  item={item}
                  icon={<TreePine className="w-5 h-5 text-[#016630]" />}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* FAB - Nova Coleta */}
      <button
        onClick={() => navigate("/app/coleta/coletas")}
        className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-[#0F3D26] text-white shadow-lg flex items-center justify-center hover:bg-[#0F3D26]/90 transition-all duration-300 hover:scale-110 z-40 active:scale-95"
        aria-label="Nova Coleta"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}
