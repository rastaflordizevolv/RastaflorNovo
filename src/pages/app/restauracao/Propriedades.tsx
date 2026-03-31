import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MobileHeader } from "@/components/app/MobileHeader";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import { MapPin, ChevronRight, Plus, Navigation, Search } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface IPropriedade {
  id: string;
  nome: string;
  municipio: string;
  estado: string;
  area_total: number;
  area_disponivel: number;
  proprietarios: number;
  latitude?: string;
  longitude?: string;
}

const mockPropriedades: IPropriedade[] = [
  { id: "1", nome: "Fazenda São José", municipio: "Paraíba do Sul", estado: "RJ", area_total: 150, area_disponivel: 80, proprietarios: 2 },
  { id: "2", nome: "Sítio Boa Vista", municipio: "Valença", estado: "RJ", area_total: 95, area_disponivel: 60, proprietarios: 1 },
  { id: "3", nome: "Fazenda Santa Maria", municipio: "Barra do Piraí", estado: "RJ", area_total: 200, area_disponivel: 120, proprietarios: 3 },
  { id: "4", nome: "Chácara Ipê Amarelo", municipio: "Vassouras", estado: "RJ", area_total: 45, area_disponivel: 30, proprietarios: 1 },
];

export default function AppRestauracaoPropriedades() {
  const navigate = useNavigate();
  const [busca, setBusca] = useState("");
  const [detalhesOpen, setDetalhesOpen] = useState(false);
  const [novaOpen, setNovaOpen] = useState(false);
  const [selected, setSelected] = useState<IPropriedade | null>(null);

  const [novoNome, setNovoNome] = useState("");
  const [novoCidade, setNovoCidade] = useState("");
  const [novoArea, setNovoArea] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [capturando, setCapturando] = useState(false);

  const filtered = mockPropriedades.filter((p) =>
    p.nome.toLowerCase().includes(busca.toLowerCase())
  );

  const handleCapturarGPS = async () => {
    setCapturando(true);
    // Simulação — em produção usaria @capacitor/geolocation
    setTimeout(() => {
      setLatitude("-22.1234");
      setLongitude("-43.5678");
      setCapturando(false);
      toast({ title: "Coordenadas capturadas", description: "GPS obtido com sucesso." });
    }, 1500);
  };

  const handleSalvar = () => {
    if (!novoNome.trim()) {
      toast({ title: "Erro", description: "Informe o nome da propriedade.", variant: "destructive" });
      return;
    }
    toast({ title: "Propriedade salva", description: `${novoNome} cadastrada com sucesso.` });
    setNovoNome("");
    setNovoCidade("");
    setNovoArea("");
    setLatitude("");
    setLongitude("");
    setNovaOpen(false);
  };

  return (
    <>
      <MobileHeader title="Propriedades" backTo="/app/restauracao/inicio" />

      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-32 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar propriedade..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Card List */}
        {filtered.map((prop) => (
          <Card
            key={prop.id}
            onClick={() => { setSelected(prop); setDetalhesOpen(true); }}
            className="p-4 cursor-pointer transition-all duration-300 active:scale-[0.98] hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#0F3D26]/10 dark:bg-white/10 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-[#0F3D26] dark:text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-card-foreground truncate">{prop.nome}</h3>
                <p className="text-xs text-muted-foreground">{prop.municipio} - {prop.estado}</p>
              </div>
              <div className="text-right shrink-0 flex items-center gap-2">
                <div>
                  <span className="text-sm font-semibold text-card-foreground">{prop.area_total} ha</span>
                  <p className="text-[10px] text-muted-foreground">Área Total</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>
          </Card>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            Nenhuma propriedade encontrada.
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => setNovaOpen(true)}
        className="fixed bottom-24 right-5 z-40 w-14 h-14 rounded-full bg-[#0F3D26] text-white flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-transform"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Detalhes Drawer */}
      <Drawer open={detalhesOpen} onOpenChange={setDetalhesOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{selected?.nome}</DrawerTitle>
            <DrawerDescription>{selected?.municipio} - {selected?.estado}</DrawerDescription>
          </DrawerHeader>
          <div className="px-4 pb-2 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-muted/50 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground">Área Total</p>
                <p className="text-lg font-bold text-foreground">{selected?.area_total} ha</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-3 text-center">
                <p className="text-xs text-muted-foreground">Disponível</p>
                <p className="text-lg font-bold text-foreground">{selected?.area_disponivel} ha</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Proprietários</span>
              <Badge variant="secondary">{selected?.proprietarios}</Badge>
            </div>
          </div>
          <DrawerFooter>
            <Button
              onClick={() => { setDetalhesOpen(false); navigate(`/app/restauracao/propriedades/${selected?.id}`); }}
              className="w-full bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
            >
              Ver Detalhes Completos
            </Button>
            <DrawerClose asChild>
              <Button variant="outline" className="w-full">Fechar</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {/* Nova Propriedade Drawer */}
      <Drawer open={novaOpen} onOpenChange={setNovaOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Nova Propriedade</DrawerTitle>
            <DrawerDescription>Cadastro rápido de campo</DrawerDescription>
          </DrawerHeader>
          <div className="px-4 pb-2 space-y-4">
            <div className="space-y-2">
              <Label>Nome da Propriedade</Label>
              <Input placeholder="Ex: Fazenda Esperança" value={novoNome} onChange={(e) => setNovoNome(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Cidade / UF</Label>
              <Input placeholder="Ex: Valença - RJ" value={novoCidade} onChange={(e) => setNovoCidade(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Área Total (ha)</Label>
              <Input type="number" placeholder="0" value={novoArea} onChange={(e) => setNovoArea(e.target.value)} />
            </div>

            {/* GPS */}
            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                className="w-full border-[#0F3D26] text-[#0F3D26] dark:border-emerald-400 dark:text-emerald-400 hover:bg-[#0F3D26]/5"
                onClick={handleCapturarGPS}
                disabled={capturando}
              >
                <Navigation className="w-4 h-4 mr-2" />
                {capturando ? "Capturando..." : "📍 Capturar Coordenadas Atuais"}
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Latitude</Label>
                  <Input readOnly value={latitude} placeholder="—" className="bg-muted/50 text-sm" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">Longitude</Label>
                  <Input readOnly value={longitude} placeholder="—" className="bg-muted/50 text-sm" />
                </div>
              </div>
            </div>
          </div>
          <DrawerFooter>
            <Button onClick={handleSalvar} className="w-full bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white">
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
