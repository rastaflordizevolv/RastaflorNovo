import { useState } from "react";
import { ColetaTopbar } from "@/components/coleta/ColetaTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  AlertTriangle, FileText, CalendarIcon, ArrowLeft, Download,
  Users, MapPin, ClipboardList, Sprout, Leaf,
} from "lucide-react";
import { format, subDays, subYears } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useEquipeMembros, usePropriedades, useColetas, useMatrizes, useEspecies } from "@/hooks/useColetaData";

type ReportType = "instituicao" | "coleta";

const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

export default function Relatorios() {
  const [dicasOpen, setDicasOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);

  // Form state
  const [tipoRelatorio, setTipoRelatorio] = useState<ReportType>("instituicao");
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();
  const [calendarOpen, setCalendarOpen] = useState(false);

  // View state
  const [showReport, setShowReport] = useState(false);

  // Data hooks
  const { data: equipe = [] } = useEquipeMembros();
  const { data: propriedades = [] } = usePropriedades();
  const { data: coletas = [] } = useColetas();
  const { data: matrizes = [] } = useMatrizes();
  const { data: especiesData = [] } = useEspecies();

  // Process data for report
  const equipeStats = equipe.map(m => {
    const coletasMembro = coletas.filter((c: any) => c.coletor_id === m.id);
    const matrizesMembro = matrizes.filter((mat: any) => mat.responsavel_id === m.id); // Assuming responsavel_id exists or similar logic
    const pesoTotal = coletasMembro.reduce((acc: number, c: any) => acc + (Number(c.peso_kg) || 0), 0);
    return {
      nome: m.nome,
      funcao: m.funcao || "—",
      matrizes: matrizesMembro.length, // Placeholder logic if no direct link
      sementes: pesoTotal.toFixed(1)
    };
  });

  const propStats = propriedades.map(p => {
    const matrizesProp = matrizes.filter((m: any) => m.propriedade_id === p.id);
    return {
      nome: p.nome,
      municipio: `${p.municipio} - ${p.estado}`,
      matrizes: matrizesProp.length,
      area: p.area_total || 0
    };
  });

  const atividadeStats = [
    { tipo: "Coletas", quantidade: coletas.length, especies: `${new Set(coletas.map((c: any) => c.especie_id)).size} espécies`, total: `${coletas.reduce((acc: number, c: any) => acc + (Number(c.peso_kg) || 0), 0).toFixed(1)} kg` },
    { tipo: "Matrizes", quantidade: matrizes.length, especies: `${new Set(matrizes.map((m: any) => m.especie_id)).size} espécies`, total: "—" },
  ];

  // Build fenologia from real matrix data grouped by species
  const fenologiaMap = new Map<string, { florescimento: Set<number>; frutificacao: Set<number> }>();
  matrizes.forEach((m: any) => {
    const espNome = m.especies?.nome_popular;
    if (!espNome) return;
    if (!fenologiaMap.has(espNome)) fenologiaMap.set(espNome, { florescimento: new Set(), frutificacao: new Set() });
    const entry = fenologiaMap.get(espNome)!;
    const fenologia = (m.etapa_fenologia || "").toLowerCase();
    const created = new Date(m.created_at || m.data_registro);
    const mes = created.getMonth() + 1;
    if (fenologia.includes("flora")) entry.florescimento.add(mes);
    if (fenologia.includes("frut") || fenologia.includes("fruto")) entry.frutificacao.add(mes);
  });
  const fenologiaStats = Array.from(fenologiaMap.entries()).map(([especie, data]) => ({
    especie,
    florescimento: Array.from(data.florescimento),
    frutificacao: Array.from(data.frutificacao),
  }));

  const handleUltimos30Dias = () => {
    const end = new Date();
    const start = subDays(end, 30);
    setDateFrom(start); setDateTo(end);
  };

  const handleMaximo = () => {
    const end = new Date();
    const start = subYears(end, 1);
    setDateFrom(start); setDateTo(end);
  };

  const periodLabel = dateFrom && dateTo ? `${format(dateFrom, "dd/MM/yyyy")} - ${format(dateTo, "dd/MM/yyyy")}` : "";

  if (showReport) {
    return (
      <div className="flex flex-col h-full">
        <ColetaTopbar onDicasClick={() => setDicasOpen(true)} />
        <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Visualização de Relatório</h1>
            <p className="text-sm text-muted-foreground">Visualize o relatório de coleta</p>
            <p className="text-xs text-muted-foreground mt-1">Início &gt; Relatórios de Coleta &gt; Visualização</p>
          </div>

          <div className="bg-[#0F3D26] rounded-xl px-6 py-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Relatório Gerado</h2>
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => setShowReport(false)} className="text-white hover:text-white hover:bg-white/15 gap-1.5">
                <ArrowLeft className="w-4 h-4" /> Voltar
              </Button>
              <Button variant="ghost" className="text-white hover:text-white hover:bg-white/15 gap-1.5">
                <Download className="w-4 h-4" /> Gerar PDF
              </Button>
            </div>
          </div>

          <div className="space-y-6">
            <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10 overflow-hidden">
              <div className="bg-[#0F3D26]/10 dark:bg-[#0F3D26]/40 px-6 py-3 flex items-center gap-2">
                <Users className="w-5 h-5 text-[#016630] dark:text-white/80" /><h3 className="text-base font-semibold text-foreground">Equipe Envolvida</h3>
              </div>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 dark:bg-white/5 hover:bg-muted/30">
                        <TableHead>Nome</TableHead><TableHead>Função</TableHead><TableHead>Matrizes (Nº)</TableHead><TableHead className="text-right">Sementes (kg)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {equipeStats.map((m) => (
                        <TableRow key={m.nome} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                          <TableCell className="font-medium text-foreground">{m.nome}</TableCell>
                          <TableCell className="text-muted-foreground">{m.funcao}</TableCell>
                          <TableCell className="font-semibold text-foreground">{m.matrizes}</TableCell>
                          <TableCell className="text-right text-muted-foreground">{m.sementes} kg</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10 overflow-hidden">
              <div className="bg-[#0F3D26]/10 dark:bg-[#0F3D26]/40 px-6 py-3 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#016630] dark:text-white/80" /><h3 className="text-base font-semibold text-foreground">Propriedades</h3>
              </div>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 dark:bg-white/5 hover:bg-muted/30">
                        <TableHead>Nome</TableHead><TableHead>Município</TableHead><TableHead>Matrizes</TableHead><TableHead className="text-right">Área (ha)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {propStats.map((p) => (
                        <TableRow key={p.nome} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                          <TableCell className="font-medium text-foreground">{p.nome}</TableCell>
                          <TableCell className="text-muted-foreground">{p.municipio}</TableCell>
                          <TableCell className="font-semibold text-foreground">{p.matrizes}</TableCell>
                          <TableCell className="text-right text-muted-foreground">{p.area} ha</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10 overflow-hidden">
              <div className="bg-[#0F3D26]/10 dark:bg-[#0F3D26]/40 px-6 py-3 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#016630] dark:text-white/80" /><h3 className="text-base font-semibold text-foreground">Resumo de Atividades</h3>
              </div>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 dark:bg-white/5 hover:bg-muted/30">
                        <TableHead>Tipo</TableHead><TableHead>Quantidade</TableHead><TableHead>Abrangência</TableHead><TableHead className="text-right">Volume</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {atividadeStats.map((a) => (
                        <TableRow key={a.tipo} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                          <TableCell className="font-medium text-foreground">{a.tipo}</TableCell>
                          <TableCell className="font-semibold text-foreground">{a.quantidade}</TableCell>
                          <TableCell className="text-muted-foreground">{a.especies}</TableCell>
                          <TableCell className="text-right font-semibold text-[#016630] dark:text-green-400">{a.total}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10 overflow-hidden">
              <div className="bg-[#0F3D26]/10 dark:bg-[#0F3D26]/40 px-6 py-3 flex items-center gap-2">
                <Leaf className="w-5 h-5 text-[#016630] dark:text-white/80" /><h3 className="text-base font-semibold text-foreground">Calendário Fenológico (Estimado)</h3>
              </div>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30 dark:bg-white/5 hover:bg-muted/30">
                        <TableHead className="min-w-[120px]">Espécie</TableHead>
                        {meses.map((m) => (<TableHead key={m} className="text-center min-w-[50px]">{m}</TableHead>))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {fenologiaStats.map((f) => (
                        <TableRow key={f.especie} className="hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                          <TableCell className="font-medium text-foreground">{f.especie}</TableCell>
                          {Array.from({ length: 12 }, (_, i) => i + 1).map((mes) => {
                            const isFlor = f.florescimento.includes(mes);
                            const isFrut = f.frutificacao.includes(mes);
                            return (
                              <TableCell key={mes} className="text-center">
                                {isFlor && <Sprout className="w-4 h-4 text-[#016630] dark:text-green-400 mx-auto" />}
                                {isFrut && <span className="text-amber-500 text-lg leading-none">⚇</span>}
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        <button onClick={() => setBugOpen(true)} className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white shadow-lg flex items-center justify-center hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110 z-40"><AlertTriangle className="w-6 h-6" /></button>
        <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
        <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <ColetaTopbar onDicasClick={() => setDicasOpen(true)} />
      <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Relatórios de Coleta</h1>
          <p className="text-sm text-muted-foreground">Visualize e gere relatórios de coleta</p>
          <p className="text-xs text-muted-foreground mt-1">Início &gt; Relatórios de Coleta</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#DBFCE7] flex items-center justify-center"><FileText className="w-5 h-5 text-[#016630]" /></div>
          <div><h2 className="text-lg font-bold text-foreground">Relatórios</h2><p className="text-sm text-muted-foreground">Selecione as opções abaixo para gerar seu documento</p></div>
        </div>

        <Card className="bg-card dark:bg-[#1E2621] border-border dark:border-white/10">
          <CardContent className="p-6 space-y-6">
            <div className="space-y-2">
              <Label className="text-foreground">Tipo de Relatório <span className="text-[#E7000B]">*</span></Label>
              <Select value={tipoRelatorio} onValueChange={(v) => setTipoRelatorio(v as ReportType)}>
                <SelectTrigger className="bg-background dark:bg-[#121212] border-border dark:border-white/10"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="instituicao">Relatório da Instituição</SelectItem><SelectItem value="coleta">Relatório de Coleta</SelectItem></SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-foreground">Período <span className="text-[#E7000B]">*</span></Label>
              <div className="flex flex-col sm:flex-row gap-3">
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="flex-1 justify-start text-left font-normal bg-background dark:bg-[#121212] border-border dark:border-white/10">
                      <CalendarIcon className="w-4 h-4 mr-2 text-muted-foreground" />
                      {periodLabel || <span className="text-muted-foreground">Selecione o intervalo</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={dateFrom}
                      selected={{ from: dateFrom, to: dateTo }}
                      onSelect={(range) => {
                        setDateFrom(range?.from);
                        setDateTo(range?.to);
                      }}
                      numberOfMonths={2}
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleUltimos30Dias} className="flex-1 sm:flex-none">Últimos 30 dias</Button>
                  <Button variant="outline" onClick={handleMaximo} className="flex-1 sm:flex-none">Máximo</Button>
                </div>
              </div>
            </div>

            <Button className="w-full bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]" disabled={!dateFrom || !dateTo} onClick={() => setShowReport(true)}>
              Gerar Relatório
            </Button>
          </CardContent>
        </Card>
      </div>
      <button onClick={() => setBugOpen(true)} className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white shadow-lg flex items-center justify-center hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110 z-40"><AlertTriangle className="w-6 h-6" /></button>
      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </div>
  );
}
