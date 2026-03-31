import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { MapPin, Upload, X, ChevronLeft, ChevronRight, ChevronDown, TreePine, LayoutGrid, FileText, Info } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useEspecies, useCreateMatriz } from "@/hooks/useColetaData";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { NovaEspecieModal } from "@/components/coleta/NovaEspecieModal";

interface AdicionarMatrizModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface EspecieItem {
  value: string;
  label: string;
}

const familiasOptions = [
  "Fabaceae", "Myrtaceae", "Lauraceae", "Melastomataceae", "Annonaceae",
  "Rubiaceae", "Euphorbiaceae", "Solanaceae", "Bignoniaceae", "Sapindaceae", "Outra",
];

const classeSucessionalOptions = [
  "Pioneira", "Secundária Inicial", "Secundária Tardia", "Clímax",
];

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const tabIcons = {
  "Dados da Matriz": TreePine,
  "Informações Adicionais": LayoutGrid,
  "Observações Úteis": FileText,
} as const;

const tabs = ["Dados da Matriz", "Informações Adicionais", "Observações Úteis"] as const;
type Tab = typeof tabs[number];

export function AdicionarMatrizModal({ open, onOpenChange }: AdicionarMatrizModalProps) {
  const [activeTab, setActiveTab] = useState<Tab>("Dados da Matriz");
  const { data: especiesDb = [] } = useEspecies();
  const especies: EspecieItem[] = especiesDb.map((e) => ({
    value: e.id,
    label: `${e.nome_popular} (${e.nome_cientifico})`,
  }));
  const [showNovaEspecie, setShowNovaEspecie] = useState(false);
  const [mobileStep, setMobileStep] = useState<Tab | null>(null);
  const isMobile = useIsMobile();
  const createMatriz = useCreateMatriz();
  const [form, setForm] = useState({
    nomePopular: "",
    familia: "",
    genero: "",
    especie: "",
    numIdentificacao: "",
    altura: "",
    circunferencia: "",
    diametro: "",
    latitude: "",
    longitude: "",
    matrizIsolada: "Isolada" as string,
    emLocalColeta: "Sim" as string,
    mesesFloracao: [] as string[],
    mesesFrutificacao: [] as string[],
    origem: "Natural" as string,
    categoria: "" as string,
    coletaExsicata: "Não" as string,
    estagioVegetativo: "",
    densidadeEspecie: "" as string,
    unidadeFitogeografica: "",
    paisagem: "",
    tipoSolo: "",
    outrasObservacoes: "",
  });

  const toggleMonth = (field: "mesesFloracao" | "mesesFrutificacao", month: string) => {
    setForm((prev) => {
      const current = prev[field];
      return {
        ...prev,
        [field]: current.includes(month)
          ? current.filter((m) => m !== month)
          : [...current, month],
      };
    });
  };

  const handleClose = () => {
    onOpenChange(false);
    setActiveTab("Dados da Matriz");
    setMobileStep(null);
  };

  const handleSave = () => {
    if (!form.numIdentificacao) return;
    const coords = form.latitude && form.longitude ? `${form.latitude}, ${form.longitude}` : undefined;
    createMatriz.mutate(
      {
        num_identificacao: form.numIdentificacao,
        data_registro: new Date().toISOString().split("T")[0],
        especie_id: form.nomePopular || undefined,
        etapa_fenologia: form.estagioVegetativo || undefined,
        coordenadas_gps: coords,
      },
      { onSuccess: () => handleClose() }
    );
  };

  const currentTabIndex = tabs.indexOf(mobileStep || activeTab);

  const handleMobileNext = () => {
    if (currentTabIndex < tabs.length - 1) {
      const next = tabs[currentTabIndex + 1];
      setMobileStep(next);
      setActiveTab(next);
    }
  };

  const handleMobilePrev = () => {
    if (currentTabIndex > 0) {
      const prev = tabs[currentTabIndex - 1];
      setMobileStep(prev);
      setActiveTab(prev);
    } else {
      setMobileStep(null);
    }
  };

  const renderDadosDaMatriz = () => (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">Modelo de formulário da Embrapa</p>

      {/* Espécie select */}
      <div>
        <Label className="text-sm font-medium">Nome Popular *</Label>
        <Select value={form.nomePopular} onValueChange={(v) => {
          const esp = especiesDb.find((e) => e.id === v);
          setForm({ ...form, nomePopular: v, familia: esp?.familia_botanica || "", genero: esp?.genero || "", especie: esp?.nome_cientifico || "" });
        }}>
          <SelectTrigger className="mt-1"><SelectValue placeholder="Selecione uma espécie..." /></SelectTrigger>
          <SelectContent>
            {especies.map((esp) => (
              <SelectItem key={esp.value} value={esp.value}>{esp.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground mt-1">
          Deseja criar uma nova espécie?{" "}
          <span
            className="text-[#016630] font-medium cursor-pointer hover:underline"
            onClick={() => setShowNovaEspecie(true)}
          >
            Clique aqui
          </span>
        </p>
      </div>

      {/* 4-col grid: Família, Gênero, Espécie, Nº Identificação */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <Label className="text-sm font-medium">Família</Label>
          <Input value={form.familia} className="mt-1 bg-muted/50" readOnly />
        </div>
        <div>
          <Label className="text-sm font-medium">Gênero</Label>
          <Input value={form.genero} className="mt-1 bg-muted/50" readOnly />
        </div>
        <div>
          <Label className="text-sm font-medium">Espécie</Label>
          <Input value={form.especie} className="mt-1 bg-muted/50" readOnly />
        </div>
        <div>
          <Label className="text-sm font-medium">Nº de identificação (Campo) *</Label>
          <Input placeholder="Ex: MAT-001" value={form.numIdentificacao} onChange={(e) => setForm({ ...form, numIdentificacao: e.target.value })} className="mt-1" />
        </div>
      </div>

      {/* 3-col grid: Altura, Circunferência, Diâmetro */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <Label className="text-sm font-medium">Altura (m)</Label>
          <Input placeholder="Ex: 15.5" value={form.altura} onChange={(e) => setForm({ ...form, altura: e.target.value })} className="mt-1" />
        </div>
        <div>
          <Label className="text-sm font-medium">Circunferência (cm)</Label>
          <Input placeholder="Ex: 120" value={form.circunferencia} onChange={(e) => setForm({ ...form, circunferencia: e.target.value })} className="mt-1" />
        </div>
        <div>
          <Label className="text-sm font-medium">Diâmetro (m)</Label>
          <Input placeholder="Ex: 0.38" value={form.diametro} onChange={(e) => setForm({ ...form, diametro: e.target.value })} className="mt-1" />
        </div>
      </div>


      <hr className="border-border dark:border-white/10" />

      {/* Localização - Coordenadas */}
      <div>
        <h3 className="text-base font-semibold text-foreground mb-1">Localização</h3>
        <p className="text-sm text-muted-foreground mb-4">Coordenadas</p>
        <TooltipProvider>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium flex items-center gap-1">
                Latitude *
                <Tooltip>
                  <TooltipTrigger asChild><Info className="w-3.5 h-3.5 text-muted-foreground" /></TooltipTrigger>
                  <TooltipContent><p>Coordenada de latitude em graus decimais</p></TooltipContent>
                </Tooltip>
              </Label>
              <Input placeholder="Ex: -23.550520" value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label className="text-sm font-medium flex items-center gap-1">
                Longitude *
                <Tooltip>
                  <TooltipTrigger asChild><Info className="w-3.5 h-3.5 text-muted-foreground" /></TooltipTrigger>
                  <TooltipContent><p>Coordenada de longitude em graus decimais</p></TooltipContent>
                </Tooltip>
              </Label>
              <Input placeholder="Ex: -46.633308" value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} className="mt-1" />
            </div>
          </div>
        </TooltipProvider>
        <Button
          className="w-full gap-2 mt-3 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white"
          onClick={() => {
            if (!navigator.geolocation) return;
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                setForm((prev) => ({
                  ...prev,
                  latitude: pos.coords.latitude.toFixed(6),
                  longitude: pos.coords.longitude.toFixed(6),
                }));
              },
              () => {},
              { enableHighAccuracy: true }
            );
          }}
        >
          <MapPin className="w-4 h-4" />
          Preencher pela localização atual
        </Button>
      </div>

      {/* Matriz Isolada - vertical radio list */}
      <div>
        <Label className="text-sm font-medium mb-2 block">Matriz isolada?</Label>
        <RadioGroup value={form.matrizIsolada} onValueChange={(v) => setForm({ ...form, matrizIsolada: v })} className="flex flex-col gap-2">
          {[
            "Isolada",
            "Borda de fragmento",
            "Trilha de fragmento",
            "Dentro do fragmento",
          ].map((opt) => (
            <label key={opt} className="flex items-center gap-2 cursor-pointer">
              <RadioGroupItem value={opt} className="border-[#0F3D26] text-[#0F3D26]" />
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </RadioGroup>
      </div>

      {/* Em Local de coleta - Sim/Não radio */}
      <div>
        <Label className="text-sm font-medium mb-2 block">Em Local de coleta?</Label>
        <RadioGroup value={form.emLocalColeta} onValueChange={(v) => setForm({ ...form, emLocalColeta: v })} className="flex gap-6">
          {["Sim", "Não"].map((opt) => (
            <label key={opt} className="flex items-center gap-2 cursor-pointer">
              <RadioGroupItem value={opt} className="border-[#0F3D26] text-[#0F3D26]" />
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </RadioGroup>
      </div>

      {/* Se NÃO está em local de coleta, mostrar campos de floração/frutificação */}
      {form.emLocalColeta === "Não" && (
        <div className="space-y-4 p-4 border border-border dark:border-white/10 rounded-lg bg-muted/20">
          <h4 className="text-sm font-semibold text-foreground">Período de Floração / Frutificação</h4>
          <div>
            <Label className="text-sm font-medium">Meses de Floração</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full mt-1 justify-between font-normal text-left h-10 truncate">
                  <span className="truncate">{form.mesesFloracao.length === 0 ? "Selecione os meses" : form.mesesFloracao.join(", ")}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[--radix-popover-trigger-width] p-2" align="start">
                <div className="grid grid-cols-2 gap-1">
                  {MESES.map((mes) => (
                    <label key={mes} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted cursor-pointer text-sm">
                      <Checkbox checked={form.mesesFloracao.includes(mes)} onCheckedChange={() => toggleMonth("mesesFloracao", mes)} />
                      {mes}
                    </label>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
          <div>
            <Label className="text-sm font-medium">Meses de Frutificação</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full mt-1 justify-between font-normal text-left h-10 truncate">
                  <span className="truncate">{form.mesesFrutificacao.length === 0 ? "Selecione os meses" : form.mesesFrutificacao.join(", ")}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[--radix-popover-trigger-width] p-2" align="start">
                <div className="grid grid-cols-2 gap-1">
                  {MESES.map((mes) => (
                    <label key={mes} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted cursor-pointer text-sm">
                      <Checkbox checked={form.mesesFrutificacao.includes(mes)} onCheckedChange={() => toggleMonth("mesesFrutificacao", mes)} />
                      {mes}
                    </label>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      )}

      <hr className="border-border dark:border-white/10" />

      {/* Fonte de Sementes */}
      <div>
        <h3 className="text-base font-semibold text-foreground mb-4">Informações para declaração de fonte de sementes</h3>
        <div className="space-y-4">
          <div>
            <Label className="text-sm font-medium mb-2 block">Origem</Label>
            <RadioGroup value={form.origem} onValueChange={(v) => setForm({ ...form, origem: v })} className="flex gap-6">
              {["Natural", "Plantada"].map((opt) => (
                <label key={opt} className="flex items-center gap-2 cursor-pointer">
                  <RadioGroupItem value={opt} className="border-[#E7000B] text-[#E7000B]" />
                  <span className="text-sm">{opt}</span>
                </label>
              ))}
            </RadioGroup>
          </div>

          <div>
            <Label className="text-sm font-medium mb-2 block">Categoria</Label>
            <RadioGroup value={form.categoria} onValueChange={(v) => setForm({ ...form, categoria: v })} className="flex flex-col gap-3">
              {[
                { value: "Identificada", desc: "Identificação taxonômica confirmada" },
                { value: "Selecionada", desc: "Avaliada por características desejáveis" },
                { value: "Qualificada", desc: "Com controle de procedência" },
                { value: "Testada", desc: "Testada cientificamente" },
              ].map((cat) => (
                <label key={cat.value} className="flex items-start gap-2 cursor-pointer">
                  <RadioGroupItem value={cat.value} className="mt-0.5 border-[#0F3D26] text-[#0F3D26]" />
                  <div>
                    <span className="text-sm font-medium">{cat.value}</span>
                    <p className="text-xs text-muted-foreground">{cat.desc}</p>
                  </div>
                </label>
              ))}
            </RadioGroup>
          </div>
        </div>
      </div>
    </div>
  );

  const renderInformacoesAdicionais = () => (
    <div className="space-y-6">
      <h3 className="text-base font-semibold text-foreground">Informações adicionais da matriz</h3>

      <div>
        <Label className="text-sm font-medium mb-2 block">Coleta de Exsicata</Label>
        <RadioGroup value={form.coletaExsicata} onValueChange={(v) => setForm({ ...form, coletaExsicata: v })} className="flex gap-6">
          {["Sim", "Não"].map((opt) => (
            <label key={opt} className="flex items-center gap-2 cursor-pointer">
              <RadioGroupItem value={opt} className="border-[#E7000B] text-[#E7000B]" />
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div>
        <Label className="text-sm font-medium">Estágio Vegetativo</Label>
        <Select value={form.estagioVegetativo} onValueChange={(v) => setForm({ ...form, estagioVegetativo: v })}>
          <SelectTrigger className="mt-1"><SelectValue placeholder="Selecione o estágio..." /></SelectTrigger>
          <SelectContent>
            {["Vegetativo", "Florescendo", "Fruto Verde", "Fruto Maduro", "Fruto dispersando"].map((opt) => (
              <SelectItem key={opt} value={opt}>{opt}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Densidade da Espécie</Label>
        <RadioGroup value={form.densidadeEspecie} onValueChange={(v) => setForm({ ...form, densidadeEspecie: v })} className="flex flex-col gap-2">
          {[
            { value: "nao_se_aplica", label: "Não se aplica" },
            { value: "rara", label: "Rara | Até 5 indivíduos/ha" },
            { value: "media", label: "Média | 5-15 indivíduos/ha" },
            { value: "abundante", label: "Abundante | Maior que 15 indivíduos/ha" },
          ].map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
              <RadioGroupItem value={opt.value} className="border-[#E7000B] text-[#E7000B]" />
              <span className="text-sm">{opt.label}</span>
            </label>
          ))}
        </RadioGroup>
      </div>
    </div>
  );

  const renderObservacoesUteis = () => (
    <div className="space-y-6">
      <h3 className="text-base font-semibold text-foreground">Observações úteis da matriz</h3>

      <div>
        <Label className="text-sm font-medium">Unidade Fitogeográfica</Label>
        <Select value={form.unidadeFitogeografica} onValueChange={(v) => setForm({ ...form, unidadeFitogeografica: v })}>
          <SelectTrigger className="mt-1"><SelectValue placeholder="Selecione..." /></SelectTrigger>
          <SelectContent>
            {["Amazônia", "Caatinga", "Cerrado", "Pantanal", "Mata Atlântica", "Pampa"].map((opt) => (
              <SelectItem key={opt} value={opt}>{opt}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Paisagem</Label>
        <RadioGroup value={form.paisagem} onValueChange={(v) => setForm({ ...form, paisagem: v })} className="flex flex-col gap-2">
          {[
            "Planície",
            "Terço inferior de encosta",
            "Terço médio de encosta",
            "Terço superior de encosta",
          ].map((opt) => (
            <label key={opt} className="flex items-center gap-2 cursor-pointer">
              <RadioGroupItem value={opt} className="border-[#0F3D26] text-[#0F3D26]" />
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div>
        <Label className="text-sm font-medium mb-2 block">Tipo de Solo</Label>
        <RadioGroup value={form.tipoSolo} onValueChange={(v) => setForm({ ...form, tipoSolo: v })} className="flex flex-col gap-2">
          {[
            "Solo hidromórfico – alagado",
            "Solo semi-hidromórfico – úmido",
            "Solo não hidromórfico – seco",
          ].map((opt) => (
            <label key={opt} className="flex items-center gap-2 cursor-pointer">
              <RadioGroupItem value={opt} className="border-[#0F3D26] text-[#0F3D26]" />
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div>
        <Label className="text-sm font-medium">Outras Observações</Label>
        <Textarea
          placeholder="Insira observações adicionais sobre a matriz..."
          value={form.outrasObservacoes}
          onChange={(e) => setForm({ ...form, outrasObservacoes: e.target.value })}
          className="mt-1 min-h-[120px]"
        />
      </div>

      {/* Anexos de Fotos */}
      <div>
        <Label className="text-sm font-medium">Anexos de Fotos</Label>
        <div className="mt-1 border-2 border-dashed border-border dark:border-white/10 rounded-lg p-6 flex flex-col items-center justify-center text-muted-foreground cursor-pointer hover:bg-muted/30 transition-colors">
          <Upload className="w-5 h-5 mb-1" />
          <span className="text-sm">Clique para adicionar fotos da matriz</span>
        </div>
      </div>
    </div>
  );


  const renderActiveContent = () => {
    const tab = mobileStep || activeTab;
    if (tab === "Dados da Matriz") return renderDadosDaMatriz();
    if (tab === "Informações Adicionais") return renderInformacoesAdicionais();
    return renderObservacoesUteis();
  };

  // Mobile: menu de etapas
  const renderMobileMenu = () => (
    <div className="flex-1 px-4 py-5 space-y-2">
      <p className="text-sm text-muted-foreground mb-3">Selecione uma seção para preencher:</p>
      {tabs.map((tab, i) => {
        const Icon = tabIcons[tab];
        return (
          <button
            key={tab}
            onClick={() => { setMobileStep(tab); setActiveTab(tab); }}
            className="w-full flex items-center justify-between px-4 py-3.5 rounded-lg border border-border dark:border-white/10 text-left text-sm font-medium text-foreground hover:bg-muted/50 transition-all duration-200"
          >
            <span className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[#0F3D26] text-white text-xs flex items-center justify-center font-semibold">
                <Icon className="w-3.5 h-3.5" />
              </span>
              {tab}
            </span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Modal Nova Matriz */}
      <Dialog open={open && !showNovaEspecie} onOpenChange={(v) => { if (!v) handleClose(); }}>
        <DialogContent className={`p-0 overflow-hidden dark:bg-[#1E2621] dark:border-white/10 [&>button]:hidden ${
          isMobile ? "max-w-[95vw] max-h-[90vh]" : "sm:max-w-3xl max-h-[90vh]"
        }`}>
          {/* Header */}
          <div className="px-4 sm:px-6 py-4 flex items-center justify-between shrink-0 border-b border-border dark:border-white/10">
            {isMobile && mobileStep ? (
              <button onClick={handleMobilePrev} className="text-foreground hover:text-foreground/80 transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
            ) : (
              <div />
            )}
            <DialogTitle className="text-foreground text-lg font-semibold">
              {isMobile && mobileStep ? mobileStep : "Criar Árvore Matriz"}
            </DialogTitle>
            <button onClick={handleClose} className="text-muted-foreground hover:text-foreground transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          {isMobile ? (
            <div className="flex flex-col overflow-hidden" style={{ maxHeight: "calc(90vh - 130px)" }}>
              <div className="flex-1 overflow-y-auto">
                {mobileStep ? (
                  <div className="px-4 py-5">
                    {renderActiveContent()}
                  </div>
                ) : (
                  renderMobileMenu()
                )}
              </div>

              {/* Mobile footer */}
              <div className="shrink-0 flex gap-3 px-4 py-3 border-t border-border dark:border-white/10 bg-muted/30">
                {mobileStep ? (
                  <>
                    <Button variant="outline" className="flex-1" onClick={handleMobilePrev}>
                      <ChevronLeft className="w-4 h-4 mr-1" /> Voltar
                    </Button>
                    {currentTabIndex < tabs.length - 1 ? (
                      <Button className="flex-1 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white" onClick={handleMobileNext}>
                        Próximo <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    ) : (
                      <Button className="flex-1 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white" onClick={handleSave}>
                        Salvar e Continuar
                      </Button>
                    )}
                  </>
                ) : (
                  <Button className="flex-1 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white" onClick={handleSave}>
                    Salvar e Continuar
                  </Button>
                )}
              </div>
            </div>
          ) : (
            /* Desktop layout */
            <>
              <div className="flex min-h-[400px]" style={{ maxHeight: "calc(90vh - 140px)" }}>
                {/* Sidebar tabs with icons */}
                <div className="w-52 shrink-0 border-r border-border dark:border-white/10 py-4 px-3 space-y-1">
                  {tabs.map((tab) => {
                    const Icon = tabIcons[tab];
                    return (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`w-full text-left px-4 py-2.5 rounded-md text-sm font-medium transition-all duration-200 flex items-center gap-2.5 ${
                          activeTab === tab
                            ? "bg-[#0F3D26] text-white"
                            : "text-foreground hover:bg-muted/50"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {tab}
                      </button>
                    );
                  })}
                </div>

                {/* Content */}
                <div className="flex-1 px-6 py-5 overflow-y-auto">
                  {renderActiveContent()}
                </div>
              </div>

              {/* Desktop footer */}
              <div className="shrink-0 flex justify-end px-6 py-4 border-t border-border dark:border-white/10 bg-muted/30">
                <Button
                  className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
                  onClick={handleSave}
                >
                  Salvar e Continuar
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal completa de Nova Espécie */}
      <NovaEspecieModal open={showNovaEspecie} onOpenChange={setShowNovaEspecie} />
    </>
  );
}
