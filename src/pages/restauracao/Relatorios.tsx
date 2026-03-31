import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { RestauracaoTopbar } from "@/components/restauracao/RestauracaoTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon, MapPin, Tag, Download, AlertTriangle, FileText } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts";

const COLORS = ["#E879A8", "#34D399", "#FBBF24", "#60A5FA", "#A78BFA", "#FB923C"];

export default function Relatorios() {
  const empresaId = useEmpresaId();
  const [dicasOpen, setDicasOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});

  const { data: plantiosAgg } = useQuery({
    queryKey: ["relatorio_plantios", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("plantios_projeto").select("hectares_plantados, numero_mudas, volume_sementes_kg");
      if (error) throw error;
      return {
        hectares: data.reduce((s, p) => s + (Number(p.hectares_plantados) || 0), 0),
        mudas: data.reduce((s, p) => s + (Number(p.numero_mudas) || 0), 0),
        sementes: data.reduce((s, p) => s + (Number(p.volume_sementes_kg) || 0), 0),
      };
    },
    enabled: !!empresaId,
  });

  const { data: despesas = [] } = useQuery({
    queryKey: ["relatorio_despesas", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("despesas").select("*").order("data_despesa", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const { data: propriedades = [] } = useQuery({
    queryKey: ["relatorio_propriedades", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("propriedades").select("*");
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const { data: especies = [] } = useQuery({
    queryKey: ["relatorio_especies", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("especies").select("*");
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const { data: fornecedores = [] } = useQuery({
    queryKey: ["relatorio_fornecedores", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("fornecedores").select("*");
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const { data: equipe = [] } = useQuery({
    queryKey: ["relatorio_equipe", empresaId],
    queryFn: async () => {
      const { data, error } = await supabase.from("equipe_membros").select("*");
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const totalInvestimento = despesas.reduce((s: number, d: any) => s + (Number(d.valor) || 0), 0);

  // Aggregate despesas by categoria for pie chart
  const despesasPorCategoria = despesas.reduce((acc: any, d: any) => {
    acc[d.categoria] = (acc[d.categoria] || 0) + Number(d.valor);
    return acc;
  }, {});
  const pieData = Object.entries(despesasPorCategoria).map(([name, value], i) => ({
    name, value: value as number, color: COLORS[i % COLORS.length],
  }));

  const kpis = [
    { value: `${plantiosAgg?.hectares?.toFixed(1) || 0} ha`, label: "Total de Hectares Restaurados" },
    { value: String(plantiosAgg?.mudas || 0), label: "Total de Mudas Plantadas" },
    { value: `${plantiosAgg?.sementes?.toFixed(1) || 0} kg`, label: "Total de Sementes (Kg)" },
    { value: totalInvestimento.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }), label: "Valor Total (R$)" },
    { value: String(propriedades.length), label: "Total de Propriedades" },
  ];

  return (
    <>
      <RestauracaoTopbar onDicasClick={() => setDicasOpen(true)} />
      <div className="flex-1 p-6 lg:p-8 space-y-8 overflow-y-auto">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Relatórios</h1>
          <p className="text-muted-foreground text-sm">Análises e relatórios detalhados</p>
          <span className="text-xs text-muted-foreground">Início &gt; Relatórios</span>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {kpis.map((kpi) => (
            <Card key={kpi.label} className="transition-all duration-300 hover:scale-[1.02] hover:shadow-lg dark:bg-[#1E2621] dark:border-white/10">
              <CardContent className="p-5">
                <p className="text-3xl font-bold text-foreground dark:text-white">{kpi.value}</p>
                <p className="text-sm text-muted-foreground dark:text-white/60 mt-1">{kpi.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Propriedades + Visão Financeira */}
        <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-6">
          <Card className="dark:bg-[#1E2621] dark:border-white/10">
            <CardContent className="p-6 space-y-4">
              <h3 className="text-lg font-bold text-foreground dark:text-white">Propriedades Atendidas</h3>
              {propriedades.length === 0 ? (
                <p className="text-muted-foreground text-sm py-4">Nenhuma propriedade cadastrada.</p>
              ) : propriedades.map((prop: any) => (
                <Card key={prop.id} className="dark:bg-[#1E2621] dark:border-white/10">
                  <CardContent className="p-5 space-y-2">
                    <h4 className="font-bold text-foreground dark:text-white">{prop.nome}</h4>
                    <div className="space-y-1 text-sm text-muted-foreground dark:text-white/60">
                      <p className="flex items-center gap-2"><MapPin className="w-4 h-4" />{prop.municipio}, {prop.estado}</p>
                      <p className="flex items-center gap-2"><Tag className="w-4 h-4" />{prop.area_total ?? 0} hectares</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>

          <Card className="dark:bg-[#1E2621] dark:border-white/10">
            <CardContent className="p-6 space-y-6">
              <h3 className="text-lg font-bold text-foreground dark:text-white">Visão Financeira</h3>
              {pieData.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={3}>
                        {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Legend formatter={(value) => <span className="text-sm text-foreground dark:text-white">{value}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">Nenhuma despesa registrada.</p>
              )}
              <div className="flex items-center justify-between pt-3 border-t border-border dark:border-white/10">
                <span className="font-semibold text-foreground dark:text-white">Total</span>
                <span className="font-bold text-[#E7000B]">{totalInvestimento.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Espécies */}
        <Card className="dark:bg-[#1E2621] dark:border-white/10">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-foreground dark:text-white mb-4">Lista de Espécies</h3>
            <div className="overflow-x-auto rounded-lg border border-border dark:border-white/10">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#F8F8F8] dark:bg-[#0F3D26]/30 hover:bg-[#F8F8F8] dark:hover:bg-[#0F3D26]/30">
                    <TableHead className="font-semibold">Nome Popular</TableHead>
                    <TableHead className="font-semibold">Nome Científico</TableHead>
                    <TableHead className="font-semibold">Categoria</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {especies.length === 0 ? (
                    <TableRow><TableCell colSpan={3} className="text-center py-4 text-muted-foreground">Nenhuma espécie.</TableCell></TableRow>
                  ) : especies.map((e: any) => (
                    <TableRow key={e.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                      <TableCell className="font-medium dark:text-white">{e.nome_popular}</TableCell>
                      <TableCell className="dark:text-white/80">{e.nome_cientifico}</TableCell>
                      <TableCell className="dark:text-white/80">{e.categoria_sucessional || "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Fornecedores */}
        <Card className="dark:bg-[#1E2621] dark:border-white/10">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-foreground dark:text-white mb-4">Fornecedores</h3>
            <div className="overflow-x-auto rounded-lg border border-border dark:border-white/10">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#F8F8F8] dark:bg-[#0F3D26]/30 hover:bg-[#F8F8F8] dark:hover:bg-[#0F3D26]/30">
                    <TableHead className="font-semibold">Empresa</TableHead>
                    <TableHead className="font-semibold">CNPJ</TableHead>
                    <TableHead className="font-semibold">E-mail</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fornecedores.length === 0 ? (
                    <TableRow><TableCell colSpan={3} className="text-center py-4 text-muted-foreground">Nenhum fornecedor.</TableCell></TableRow>
                  ) : fornecedores.map((f: any) => (
                    <TableRow key={f.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                      <TableCell className="font-medium dark:text-white">{f.razao_social}</TableCell>
                      <TableCell className="dark:text-white/80">{f.cnpj || "—"}</TableCell>
                      <TableCell className="dark:text-white/80">{f.email || "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Equipe */}
        <Card className="dark:bg-[#1E2621] dark:border-white/10">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-foreground dark:text-white mb-4">Equipe</h3>
            <div className="overflow-x-auto rounded-lg border border-border dark:border-white/10">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#F8F8F8] dark:bg-[#0F3D26]/30 hover:bg-[#F8F8F8] dark:hover:bg-[#0F3D26]/30">
                    <TableHead className="font-semibold">Nome</TableHead>
                    <TableHead className="font-semibold">Função</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {equipe.length === 0 ? (
                    <TableRow><TableCell colSpan={3} className="text-center py-4 text-muted-foreground">Nenhum membro.</TableCell></TableRow>
                  ) : equipe.map((m: any) => (
                    <TableRow key={m.id} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                      <TableCell className="font-medium dark:text-white">{m.nome}</TableCell>
                      <TableCell className="dark:text-white/80">{m.funcao || "—"}</TableCell>
                      <TableCell className="dark:text-white/80">{m.status || "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-40">
          <button className="w-14 h-14 rounded-full bg-[#0F3D26] text-white flex items-center justify-center shadow-lg hover:bg-[#0F3D26]/90 transition-all duration-300 hover:scale-110">
            <FileText className="w-6 h-6" />
          </button>
          <button className="w-14 h-14 rounded-full bg-[#E7000B] text-white flex items-center justify-center shadow-lg hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110" onClick={() => setBugOpen(true)}>
            <AlertTriangle className="w-6 h-6" />
          </button>
        </div>
      </div>

      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </>
  );
}
