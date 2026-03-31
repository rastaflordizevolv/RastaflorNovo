import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { RestauracaoTopbar } from "@/components/restauracao/RestauracaoTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { EditPropriedadeModal } from "@/components/restauracao/EditPropriedadeModal";
import { RegistrarAtividadeModal } from "@/components/restauracao/RegistrarAtividadeModal";
import { RegistrarPlantioModal } from "@/components/restauracao/RegistrarPlantioModal";
import { AdicionarAreaModal } from "@/components/restauracao/AdicionarAreaModal";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CalendarDays, Sprout, ClipboardList, TrendingUp, AlertTriangle, Plus } from "lucide-react";
import { MapPin } from "lucide-react";

const mockData: Record<string, any> = {
  "1": {
    nome: "Fazenda São José",
    municipio: "Paraíba do Sul",
    estado: "RJ",
    endereco: "Estrada Municipal 123, Km 5",
    coordenadas: "-22.1234, -43.5678",
    car: "RJ-1234567-8901234567890",
    area_total: 150,
    area_disponivel: 80,
    proprietarios: "José Silva, Maria Silva",
    area_restaurada: 45,
    area_planejada: 35,
    atividades: 3,
    ultima_atividade: "15/11/2025",
    atividades_recentes: [
      { tipo: "Plantio", data: "15/11/2025", area: "15 ha", responsavel: "João Santos", cor: "#016630" },
      { tipo: "Manutenção", data: "10/11/2025", area: "20 ha", responsavel: "Maria Oliveira", cor: "#193CB8" },
      { tipo: "Monitoramento", data: "05/11/2025", area: "30 ha", responsavel: "Pedro Costa", cor: "#6E11B0" },
    ],
  },
  "2": {
    nome: "Sítio Boa Vista",
    municipio: "Valença",
    estado: "RJ",
    endereco: "Rodovia RJ-145, Km 32",
    coordenadas: "-22.2456, -43.7012",
    car: "RJ-7654321-0987654321098",
    area_total: 95,
    area_disponivel: 60,
    proprietarios: "Fernando Alves",
    area_restaurada: 30,
    area_planejada: 60,
    atividades: 2,
    ultima_atividade: "20/11/2025",
    atividades_recentes: [
      { tipo: "Plantio", data: "20/11/2025", area: "10 ha", responsavel: "Ana Lima", cor: "#016630" },
      { tipo: "Monitoramento", data: "12/11/2025", area: "25 ha", responsavel: "Carlos Nunes", cor: "#6E11B0" },
    ],
  },
  "3": {
    nome: "Fazenda Santa Maria",
    municipio: "Barra do Piraí",
    estado: "RJ",
    endereco: "Estrada do Ribeirão, s/n",
    coordenadas: "-22.4712, -43.8234",
    car: "RJ-1122334-5566778899001",
    area_total: 200,
    area_disponivel: 120,
    proprietarios: "Roberto Souza, Ana Souza, Pedro Souza",
    area_restaurada: 60,
    area_planejada: 60,
    atividades: 2,
    ultima_atividade: "20/11/2025",
    atividades_recentes: [
      { tipo: "Plantio", data: "20/11/2025", area: "20 ha", responsavel: "Marcos Lima", cor: "#016630" },
      { tipo: "Manutenção", data: "18/11/2025", area: "15 ha", responsavel: "Julia Costa", cor: "#193CB8" },
    ],
  },
};

export default function PropriedadeDetalhes() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dicasOpen, setDicasOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [atividadeOpen, setAtividadeOpen] = useState(false);
  const [plantioOpen, setPlantioOpen] = useState(false);
  const [areaOpen, setAreaOpen] = useState(false);

  const prop = mockData[id || "1"] || mockData["1"];
  const percRestaurada = ((prop.area_restaurada / prop.area_total) * 100).toFixed(1);
  const percPlanejada = ((prop.area_planejada / prop.area_disponivel) * 100).toFixed(1);

  return (
    <>
      <RestauracaoTopbar onDicasClick={() => setDicasOpen(true)} />
      <div className="flex-1 p-6 lg:p-8 space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Início</span>
          <span>{">"}</span>
          <span className="cursor-pointer hover:underline" onClick={() => navigate("/restauracao/propriedades")}>
            Propriedades
          </span>
          <span>{">"}</span>
          <span>Detalhes da Propriedade</span>
        </div>

        {/* Actions bar (CORRIGIDO PARA TABLET E MOBILE) */}
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
          <button
            onClick={() => navigate("/restauracao/propriedades")}
            className="flex items-center gap-2 text-sm text-foreground hover:underline shrink-0"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar
          </button>

          <div className="flex flex-col md:flex-row flex-wrap justify-start xl:justify-end w-full xl:w-auto gap-2">
            <Button
              onClick={() => setAtividadeOpen(true)}
              className="w-full md:w-auto bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
            >
              <CalendarDays className="w-4 h-4 mr-1" /> Registrar Atividade
            </Button>
            <Button
              onClick={() => setPlantioOpen(true)}
              className="w-full md:w-auto bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
            >
              <Sprout className="w-4 h-4 mr-1" /> Registrar Plantio
            </Button>
            <Button
              variant="outline"
              onClick={() => setEditOpen(true)}
              className="w-full md:w-auto transition-all duration-300 hover:scale-[1.02]"
            >
              Editar Propriedade
            </Button>
            <Button
              onClick={() => setAreaOpen(true)}
              className="w-full md:w-auto bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4 mr-1" /> Adicionar Área
            </Button>
          </div>
        </div>

        {/* Info Card */}
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-full bg-[#0F3D26]/10 dark:bg-white/10 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-[#0F3D26] dark:text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-card-foreground">{prop.nome}</h2>
              <p className="text-sm text-muted-foreground">
                {prop.municipio} - {prop.estado}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-8 text-sm">
            <div>
              <span className="text-muted-foreground block">Endereço</span>
              <span className="font-medium text-card-foreground">{prop.endereco}</span>
            </div>
            <div>
              <span className="text-muted-foreground block">Coordenadas GPS</span>
              <span className="font-medium text-card-foreground">{prop.coordenadas}</span>
            </div>
            <div>
              <span className="text-muted-foreground block">CAR (Cadastro Ambiental Rural)</span>
              <span className="font-medium text-card-foreground">{prop.car}</span>
            </div>
            <div>
              <span className="text-muted-foreground block">Área Total</span>
              <span className="font-medium text-card-foreground">{prop.area_total} ha</span>
            </div>
            <div>
              <span className="text-muted-foreground block">Área Disponível</span>
              <span className="font-medium text-card-foreground">{prop.area_disponivel} ha</span>
            </div>
            <div>
              <span className="text-muted-foreground block">Proprietários</span>
              <span className="font-medium text-card-foreground">{prop.proprietarios}</span>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-full bg-[#DBFCE7] flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-[#016630]" />
              </div>
              <span className="text-sm text-muted-foreground">Área Restaurada</span>
            </div>
            <p className="text-2xl font-bold text-card-foreground">{prop.area_restaurada} ha</p>
            <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-[#016630] rounded-full" style={{ width: `${percRestaurada}%` }} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">{percRestaurada}% da área total</p>
          </div>
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-full bg-[#DBEAFE] flex items-center justify-center">
                <CalendarDays className="w-4 h-4 text-[#193CB8]" />
              </div>
              <span className="text-sm text-muted-foreground">Área Planejada</span>
            </div>
            <p className="text-2xl font-bold text-card-foreground">{prop.area_planejada} ha</p>
            <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-[#193CB8] rounded-full" style={{ width: `${percPlanejada}%` }} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">{percPlanejada}% da área disponível</p>
          </div>
          <div className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-full bg-[#F3E8FF] flex items-center justify-center">
                <ClipboardList className="w-4 h-4 text-[#6E11B0]" />
              </div>
              <span className="text-sm text-muted-foreground">Atividades Registradas</span>
            </div>
            <p className="text-2xl font-bold text-card-foreground">{prop.atividades}</p>
            <p className="text-xs text-muted-foreground mt-4">Última atividade: {prop.ultima_atividade}</p>
          </div>
        </div>

        {/* Atividades Recentes */}
        <div className="bg-card border border-border rounded-xl p-6 mt-6">
          <h3 className="text-lg font-semibold text-card-foreground mb-4">Atividades Recentes</h3>
          <div className="space-y-3">
            {prop.atividades_recentes.map((at: any, i: number) => (
              <div key={i} className="flex items-start gap-3 p-4 border border-border rounded-lg bg-background">
                <div className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: at.cor }} />
                <div>
                  <p className="font-semibold text-card-foreground">{at.tipo}</p>
                  <p className="text-sm text-muted-foreground">
                    {at.data} • {at.area} • {at.responsavel}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <EditPropriedadeModal open={editOpen} onOpenChange={setEditOpen} propriedade={prop} />
      <RegistrarAtividadeModal open={atividadeOpen} onOpenChange={setAtividadeOpen} projetoId="" />
      <RegistrarPlantioModal open={plantioOpen} onOpenChange={setPlantioOpen} projetoId="" />
      <AdicionarAreaModal open={areaOpen} onOpenChange={setAreaOpen} nomePropriedade={prop.nome} />
      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />

      <button
        onClick={() => setBugOpen(true)}
        className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-[#E7000B] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
      >
        <AlertTriangle className="w-5 h-5" />
      </button>
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </>
  );
}
