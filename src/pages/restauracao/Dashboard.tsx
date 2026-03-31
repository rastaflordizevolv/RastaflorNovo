import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { Search, User, Tag, MapPin, AlertTriangle } from "lucide-react";
import { RestauracaoTopbar } from "@/components/restauracao/RestauracaoTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import forestImage from "@/assets/forest-project.jpg";

export default function RestauracaoDashboard() {
  const navigate = useNavigate();
  const empresaId = useEmpresaId();
  const [dicasOpen, setDicasOpen] = useState(false);
  const [searchArea, setSearchArea] = useState("");
  const [bugOpen, setBugOpen] = useState(false);

  const { data: plantiosAgg } = useQuery({
    queryKey: ["dashboard_plantios_agg", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("plantios_projeto").select("hectares_plantados, numero_mudas, volume_sementes_kg");
      if (error) throw error;
      const hectares = data.reduce((s, p) => s + (Number(p.hectares_plantados) || 0), 0);
      const mudas = data.reduce((s, p) => s + (Number(p.numero_mudas) || 0), 0);
      const sementes = data.reduce((s, p) => s + (Number(p.volume_sementes_kg) || 0), 0);
      return { hectares, mudas, sementes };
    },
    enabled: !!empresaId,
  });

  const { data: projetos = [] } = useQuery({
    queryKey: ["dashboard_projetos", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("projetos_restauracao").select("*").order("created_at", { ascending: false }).limit(4);
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const { data: propriedades = [] } = useQuery({
    queryKey: ["dashboard_propriedades", empresaId, searchArea],
    queryFn: async () => {
      let q = supabase.from("propriedades").select("*").order("created_at", { ascending: false });
      if (searchArea) q = q.ilike("nome", `%${searchArea}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const kpis = [
    { label: "Hectares Plantados (Total)", value: plantiosAgg?.hectares?.toFixed(1) || "0", unit: "Ha" },
    { label: "Mudas Plantadas (Total)", value: String(plantiosAgg?.mudas || 0), unit: "unidades" },
    { label: "Quilos de sementes (Total)", value: plantiosAgg?.sementes?.toFixed(1) || "0", unit: "Kg" },
  ];

  return (
    <>
      <RestauracaoTopbar onDicasClick={() => setDicasOpen(true)} />
      <div className="flex-1 p-6 lg:p-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Visão geral dos seus projetos de restauração ambiental</p>
          <span className="text-xs text-muted-foreground">Início</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {kpis.map((kpi) => (
            <Card key={kpi.label} className="transition-all duration-300 hover:scale-[1.02] hover:shadow-lg dark:bg-[#1E2621] dark:border-white/10">
              <CardContent className="p-5">
                <p className="text-sm text-muted-foreground dark:text-white/60">{kpi.label}</p>
                <p className="mt-2">
                  <span className="text-3xl font-bold text-foreground dark:text-white">{kpi.value}</span>
                  <span className="ml-2 text-sm text-muted-foreground dark:text-white/60">{kpi.unit}</span>
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Projetos */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">Seus Projetos</h2>
            <Button variant="outline" className="border-[#0F3D26] text-[#0F3D26] hover:bg-[#0F3D26] hover:text-white dark:border-white/30 dark:text-white dark:hover:bg-white/15 transition-all duration-300 hover:scale-[1.02]" onClick={() => navigate("/restauracao/projetos")}>
              Ver todos os projetos
            </Button>
          </div>

          {projetos.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">Nenhum projeto cadastrado.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {projetos.map((project: any) => (
                <Card key={project.id} className="overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-lg dark:bg-[#1E2621] dark:border-white/10">
                  <div className="h-40 overflow-hidden">
                    <img src={forestImage} alt="Projeto florestal" className="w-full h-full object-cover" />
                  </div>
                  <CardContent className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold text-foreground dark:text-white">{project.nome}</h3>
                      <p className="text-xs text-muted-foreground dark:text-white/60">
                        Criado em {project.created_at ? new Date(project.created_at).toLocaleDateString("pt-BR") : "—"}
                      </p>
                    </div>
                    <Badge className="bg-[#DBFCE7] text-[#016630] border-none hover:bg-[#DBFCE7] text-xs">
                      ETAPA: {project.etapa || "—"}
                    </Badge>
                    <Button variant="outline" size="sm" className="w-full border-border dark:border-white/10 dark:text-white dark:hover:bg-white/10 transition-all duration-300 hover:scale-[1.02]" onClick={() => navigate(`/restauracao/projetos/${project.id}`)}>
                      Gerenciar Projeto
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Banco de Áreas */}
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4">Banco de Áreas</h2>
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Buscar uma área..." value={searchArea} onChange={(e) => setSearchArea(e.target.value)} className="pl-10 dark:bg-[#1E2621] dark:border-white/10 dark:text-white" />
          </div>

          {propriedades.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">Nenhuma propriedade encontrada.</div>
          ) : (
            <div className="space-y-6">
              {propriedades.map((prop: any) => (
                <Card key={prop.id} className="transition-all duration-300 hover:shadow-lg dark:bg-[#1E2621] dark:border-white/10 cursor-pointer" onClick={() => navigate(`/restauracao/propriedades/${prop.id}`)}>
                  <CardContent className="p-6 space-y-4">
                    <div>
                      <h3 className="text-lg font-bold text-foreground dark:text-white">{prop.nome}</h3>
                      <div className="mt-1 space-y-1 text-sm text-muted-foreground dark:text-white/60">
                        <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#E7000B]" />{prop.municipio}, {prop.estado}</p>
                        <p className="flex items-center gap-2"><Tag className="w-4 h-4 text-[#777777]" />Área Total: {prop.area_total ?? 0} ha</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <button className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white flex items-center justify-center shadow-lg hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110 z-40" onClick={() => setBugOpen(true)}>
          <AlertTriangle className="w-6 h-6" />
        </button>
      </div>

      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
    </>
  );
}
