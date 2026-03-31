import { useState } from "react";
import { ColetaTopbar } from "@/components/coleta/ColetaTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { NovaEspecieModal } from "@/components/coleta/NovaEspecieModal";
import { AdicionarMatrizModal } from "@/components/coleta/AdicionarMatrizModal";
import { AdicionarColetaModal } from "@/components/coleta/AdicionarColetaModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flower2, Cherry, TreeDeciduous, Plus, AlertTriangle, Leaf, Sprout, Package } from "lucide-react";
import { useColetaDashboardStats, useEspecies, useMatrizes, useColetas } from "@/hooks/useColetaData";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

const COLETA_DICAS = [
  { number: 1, text: "Cadastre as espécies", obs: "As espécies precisam estar cadastradas antes de vincular a matrizes e coletas." },
  { number: 2, text: "Cadastre as propriedades" },
  { number: 3, text: "Cadastre as árvores matrizes", obs: "Você pode importar matrizes em lote via planilha Excel na página de Matrizes." },
  { number: 4, text: "Lance as atividades de monitoramento e colheita" },
];

export default function ColetaDashboard() {
  const [dicasOpen, setDicasOpen] = useState(false);
  const [especieOpen, setEspecieOpen] = useState(false);
  const [matrizOpen, setMatrizOpen] = useState(false);
  const [coletaOpen, setColetaOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);

  const { data: stats } = useColetaDashboardStats();
  const { data: especies = [] } = useEspecies();
  const { data: matrizesRaw = [] } = useMatrizes();
  const { data: coletasRaw = [] } = useColetas();
  const { profile } = useAuth();

  // Get empresa name
  const { data: empresa } = useQuery({
    queryKey: ["empresa-nome", profile?.empresa_id],
    queryFn: async () => {
      if (!profile?.empresa_id) return null;
      const { data } = await supabase.from("empresas").select("razao_social").eq("id", profile.empresa_id).single();
      return data;
    },
    enabled: !!profile?.empresa_id,
  });

  const mesAtual = new Date().toLocaleString("pt-BR", { month: "long" });
  const mesAtualCapitalized = mesAtual.charAt(0).toUpperCase() + mesAtual.slice(1);
  const mesIndex = new Date().getMonth();
  const MESES_NOMES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
  const mesNome = MESES_NOMES[mesIndex];

  // Filter species by flowering/fruiting months
  const especiesFlorescendo = especies.filter((e) => e.meses_floracao?.includes(mesNome)).slice(0, 6);
  const especiesFrutificando = especies.filter((e) => e.meses_frutificacao?.includes(mesNome)).slice(0, 6);

  // Species that had coletas this month
  const especiesColetadas = coletasRaw
    .filter((c) => {
      const d = new Date(c.data_coleta);
      return d.getMonth() === mesIndex && d.getFullYear() === new Date().getFullYear();
    })
    .slice(0, 6)
    .map((c) => ({
      nome: (c as any).especies?.nome_popular || "—",
      cientifico: (c as any).especies?.nome_cientifico || "",
    }));

  // Matrizes by phenology stage
  const matrizesFlorescendo = matrizesRaw.filter((m) => m.etapa_fenologia === "Florescendo").slice(0, 6);
  const matrizesFrutificando = matrizesRaw.filter((m) => m.etapa_fenologia === "Frutificando").slice(0, 6);
  const matrizesColetadas = coletasRaw.slice(0, 6).map((c) => ({
    id: (c as any).arvores_matrizes?.num_identificacao || c.id.slice(0, 8),
    nome: (c as any).especies?.nome_popular || "—",
  }));

  // Top species by matrix count
  const especieMatrizCount: Record<string, { nome: string; count: number }> = {};
  matrizesRaw.forEach((m) => {
    const nome = (m as any).especies?.nome_popular;
    if (nome) {
      if (!especieMatrizCount[nome]) especieMatrizCount[nome] = { nome, count: 0 };
      especieMatrizCount[nome].count++;
    }
  });
  const topEspecies = Object.values(especieMatrizCount).sort((a, b) => b.count - a.count).slice(0, 8);

  return (
    <div className="flex flex-col h-full">
      <ColetaTopbar onDicasClick={() => setDicasOpen(true)} />

      <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Visão geral do Módulo de Coleta</p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* LEFT COLUMN - 2/3 */}
          <div className="xl:col-span-2 space-y-6">
            {/* Calendário Mensal das Espécies */}
            <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
              <CardContent className="p-6">
                <div className="mb-5">
                  <h2 className="text-lg font-bold text-foreground">
                    Calendário Mensal das Espécies – <span className="text-[#016630]">{mesAtualCapitalized}</span>
                  </h2>
                  <p className="text-sm text-muted-foreground">Espécies em diferentes estágios fenológicos neste mês</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Florescendo */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Flower2 className="w-5 h-5 text-[#EAB308]" />
                      <h3 className="text-base font-bold text-foreground">Florescendo</h3>
                    </div>
                    <button
                      onClick={() => setEspecieOpen(true)}
                      className="w-full text-sm font-semibold text-[#016630] dark:text-[#86EFAC] hover:underline mb-3 flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-4 h-4" /> ADICIONAR ESPÉCIE
                    </button>
                    <div className="space-y-2">
                      {especiesFlorescendo.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Nenhuma espécie florescendo</p>
                      ) : (
                        especiesFlorescendo.map((e, i) => (
                          <Card key={i} className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10 transition-all duration-200 hover:shadow-md">
                            <CardContent className="p-3">
                              <p className="text-sm font-medium text-foreground">{e.nome_popular}</p>
                              {e.nome_cientifico && <p className="text-xs text-muted-foreground italic">{e.nome_cientifico}</p>}
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Frutificando */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Cherry className="w-5 h-5 text-[#E7000B]" />
                      <h3 className="text-base font-bold text-foreground">Frutificando</h3>
                    </div>
                    <button
                      onClick={() => setEspecieOpen(true)}
                      className="w-full text-sm font-semibold text-[#016630] dark:text-[#86EFAC] hover:underline mb-3 flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-4 h-4" /> ADICIONAR ESPÉCIE
                    </button>
                    <div className="space-y-2">
                      {especiesFrutificando.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Nenhuma espécie frutificando</p>
                      ) : (
                        especiesFrutificando.map((e, i) => (
                          <Card key={i} className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10 transition-all duration-200 hover:shadow-md">
                            <CardContent className="p-3">
                              <p className="text-sm font-medium text-foreground">{e.nome_popular}</p>
                              {e.nome_cientifico && <p className="text-xs text-muted-foreground italic">{e.nome_cientifico}</p>}
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Coletadas */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <TreeDeciduous className="w-5 h-5 text-[#016630]" />
                      <h3 className="text-base font-bold text-foreground">Coletadas</h3>
                    </div>
                    <button
                      onClick={() => setColetaOpen(true)}
                      className="w-full text-sm font-semibold text-[#016630] dark:text-[#86EFAC] hover:underline mb-3 flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-4 h-4" /> ADICIONAR COLETA
                    </button>
                    <div className="space-y-2">
                      {especiesColetadas.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Nenhuma coleta este mês</p>
                      ) : (
                        especiesColetadas.map((e, i) => (
                          <Card key={i} className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10 transition-all duration-200 hover:shadow-md">
                            <CardContent className="p-3">
                              <p className="text-sm font-medium text-foreground">{e.nome}</p>
                              {e.cientifico && <p className="text-xs text-muted-foreground italic">{e.cientifico}</p>}
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Calendário Mensal das Matrizes */}
            <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
              <CardContent className="p-6">
                <div className="mb-5">
                  <h2 className="text-lg font-bold text-foreground">
                    Calendário Mensal das Matrizes – <span className="text-[#016630]">{mesAtualCapitalized}</span>
                  </h2>
                  <p className="text-sm text-muted-foreground">Matrizes em diferentes estágios fenológicos neste mês</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Florescendo */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Flower2 className="w-5 h-5 text-[#EAB308]" />
                      <h3 className="text-base font-bold text-foreground">Florescendo</h3>
                    </div>
                    <button
                      onClick={() => setMatrizOpen(true)}
                      className="w-full text-sm font-semibold text-[#016630] dark:text-[#86EFAC] hover:underline mb-3 flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-4 h-4" /> ADICIONAR MATRIZ
                    </button>
                    <div className="space-y-2">
                      {matrizesFlorescendo.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Nenhuma matriz florescendo</p>
                      ) : (
                        matrizesFlorescendo.map((m, i) => (
                          <Card key={i} className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10 transition-all duration-200 hover:shadow-md">
                            <CardContent className="p-3">
                              <p className="text-sm font-medium text-foreground">{m.num_identificacao}</p>
                              <p className="text-xs text-muted-foreground">{(m as any).especies?.nome_popular || "—"}</p>
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Frutificando */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Cherry className="w-5 h-5 text-[#E7000B]" />
                      <h3 className="text-base font-bold text-foreground">Frutificando</h3>
                    </div>
                    <button
                      onClick={() => setMatrizOpen(true)}
                      className="w-full text-sm font-semibold text-[#016630] dark:text-[#86EFAC] hover:underline mb-3 flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-4 h-4" /> ADICIONAR MATRIZ
                    </button>
                    <div className="space-y-2">
                      {matrizesFrutificando.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Nenhuma matriz frutificando</p>
                      ) : (
                        matrizesFrutificando.map((m, i) => (
                          <Card key={i} className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10 transition-all duration-200 hover:shadow-md">
                            <CardContent className="p-3">
                              <p className="text-sm font-medium text-foreground">{m.num_identificacao}</p>
                              <p className="text-xs text-muted-foreground">{(m as any).especies?.nome_popular || "—"}</p>
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Coletadas */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <TreeDeciduous className="w-5 h-5 text-[#016630]" />
                      <h3 className="text-base font-bold text-foreground">Coletadas</h3>
                    </div>
                    <button
                      onClick={() => setColetaOpen(true)}
                      className="w-full text-sm font-semibold text-[#016630] dark:text-[#86EFAC] hover:underline mb-3 flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-4 h-4" /> ADICIONAR COLETA
                    </button>
                    <div className="space-y-2">
                      {matrizesColetadas.length === 0 ? (
                        <p className="text-sm text-muted-foreground">Nenhuma coleta recente</p>
                      ) : (
                        matrizesColetadas.map((m, i) => (
                          <Card key={i} className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10 transition-all duration-200 hover:shadow-md">
                            <CardContent className="p-3">
                              <p className="text-sm font-medium text-foreground">{m.nome} – ID: {m.id}</p>
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT COLUMN - 1/3 */}
          <div className="space-y-6">
            {/* Indicadores */}
            <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
              <CardContent className="p-6">
                <h2 className="text-lg font-bold text-foreground mb-5">
                  Indicadores {empresa?.razao_social ? `da ${empresa.razao_social}` : ""}
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 rounded-lg border border-border dark:border-white/10 transition-all duration-300 hover:shadow-md">
                    <div className="w-12 h-12 rounded-lg bg-[#F3E8FF] dark:bg-[#6E11B0]/20 flex items-center justify-center shrink-0">
                      <Leaf className="w-6 h-6 text-[#6E11B0]" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total de matrizes</p>
                      <p className="text-2xl font-bold text-foreground">{stats?.totalMatrizes || 0}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-4 rounded-lg border border-border dark:border-white/10 transition-all duration-300 hover:shadow-md">
                    <div className="w-12 h-12 rounded-lg bg-[#FFE2E2] dark:bg-[#E7000B]/20 flex items-center justify-center shrink-0">
                      <Sprout className="w-6 h-6 text-[#E7000B]" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Espécies cadastradas</p>
                      <p className="text-2xl font-bold text-foreground">{stats?.totalEspecies || 0}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-4 rounded-lg border border-border dark:border-white/10 transition-all duration-300 hover:shadow-md">
                    <div className="w-12 h-12 rounded-lg bg-[#DBFCE7] dark:bg-[#016630]/20 flex items-center justify-center shrink-0">
                      <Package className="w-6 h-6 text-[#016630]" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Sementes colhidas</p>
                      <p className="text-2xl font-bold text-foreground">{stats?.pesoTotal || 0} kg</p>
                      <p className="text-xs text-muted-foreground">Este mês: {stats?.pesoMes || 0} kg</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Principais espécies coletadas */}
            <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-foreground">Principais espécies coletadas</h2>
                </div>
                <p className="text-xs text-muted-foreground mb-4">Por total de matrizes (N°)</p>
                {topEspecies.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nenhum dado disponível</p>
                ) : (
                  <div className="space-y-2">
                    {topEspecies.map((e, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-border dark:border-white/10 last:border-b-0">
                        <span className="text-sm text-foreground">{e.nome}</span>
                        <span className="text-sm font-bold text-[#016630] dark:text-[#86EFAC]">{e.count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <button
        onClick={() => setBugOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white shadow-lg flex items-center justify-center hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110 z-40"
      >
        <AlertTriangle className="w-6 h-6" />
      </button>

      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} steps={COLETA_DICAS} />
      <NovaEspecieModal open={especieOpen} onOpenChange={setEspecieOpen} />
      <AdicionarMatrizModal open={matrizOpen} onOpenChange={setMatrizOpen} />
      <AdicionarColetaModal open={coletaOpen} onOpenChange={setColetaOpen} />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </div>
  );
}
