import { useState, useEffect } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, ChevronLeft, ChevronRight, Upload } from "lucide-react";
import type { MatrizData } from "@/components/coleta/DetalhesMatrizModal";

export interface MatrizFormData {
  id: number;
  nomePopular: string;
  genero: string;
  especie: string;
  familia: string;
  numIdentificacao: string;
  altura: string;
  circunferencia: string;
  diametro: string;
  manterPeriodos: boolean;
  latitude: string;
  longitude: string;
  matrizIsolada: string;
  emLocalColeta: boolean;
  endereco: string;
  cidade: string;
  estado: string;
  origem: string;
  categoriaIdentificada: boolean;
  categoriaSelecionada: boolean;
  categoriaQualificada: boolean;
  categoriaTestada: boolean;
  coletaExsicata: string;
  estagioVegetativo: string;
  densidadeEspecie: string;
  unidadeFitogeografica: string;
  paisagem: string;
  tipoSolo: string;
  outrasObservacoes: string;
  local: string;
  dataRegistro: string;
  etapaFenologia: string;
}

interface MatrizDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  matriz?: MatrizData | null;
  onSave: (data: MatrizData) => void;
}

const defaultEspecies = [
  { value: "ipe_amarelo", label: "Ipê-amarelo (Handroanthus chrysotrichus)" },
  { value: "pau_brasil", label: "Pau-brasil (Paubrasilia echinata)" },
  { value: "jatoba", label: "Jatobá (Hymenaea courbaril)" },
  { value: "cedro", label: "Cedro (Cedrela fissilis)" },
  { value: "araucaria", label: "Araucária (Araucaria angustifolia)" },
];

const tabs = ["Dados da Matriz", "Informações Adicionais", "Observações"] as const;
type Tab = typeof tabs[number];

const emptyForm = {
  nomePopular: "",
  genero: "",
  especie: "",
  familia: "",
  numIdentificacao: "",
  altura: "",
  circunferencia: "",
  diametro: "",
  manterPeriodos: false,
  latitude: "",
  longitude: "",
  matrizIsolada: "Isolada",
  emLocalColeta: false,
  endereco: "",
  cidade: "",
  estado: "",
  origem: "Natural",
  categoriaIdentificada: false,
  categoriaSelecionada: false,
  categoriaQualificada: false,
  categoriaTestada: false,
  coletaExsicata: "Não",
  estagioVegetativo: "",
  densidadeEspecie: "Média",
  unidadeFitogeografica: "",
  paisagem: "",
  tipoSolo: "",
  outrasObservacoes: "",
  local: "",
  dataRegistro: new Date().toLocaleDateString("pt-BR"),
  etapaFenologia: "Florescendo",
};

export function MatrizDrawer({ open, onOpenChange, matriz, onSave }: MatrizDrawerProps) {
  const isEdit = !!matriz;
  const [step, setStep] = useState<number>(0);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (matriz) {
      setForm({
        ...emptyForm,
        nomePopular: matriz.nomePopular,
        genero: matriz.genero,
        especie: matriz.especie,
        numIdentificacao: matriz.numIdentificacao,
        local: matriz.local,
        dataRegistro: matriz.dataRegistro,
        etapaFenologia: matriz.etapaFenologia,
      });
    } else {
      setForm(emptyForm);
    }
    setStep(0);
  }, [matriz, open]);

  const handleSave = () => {
    onSave({
      id: matriz?.id ?? Date.now(),
      nomePopular: form.nomePopular || "Nova Matriz",
      genero: form.genero,
      especie: form.especie,
      numIdentificacao: form.numIdentificacao,
      local: form.local || form.endereco || "Local não informado",
      dataRegistro: form.dataRegistro,
      etapaFenologia: form.etapaFenologia || "Vegetativo",
    });
    onOpenChange(false);
  };

  const set = (key: string, value: any) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const renderStep0 = () => (
    <div className="space-y-5">
      {/* Taxonomia */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Taxonomia</h3>
        <div>
          <Label className="text-sm">Espécie *</Label>
          <Select value={form.nomePopular} onValueChange={(v) => set("nomePopular", v)}>
            <SelectTrigger className="mt-1 h-12">
              <SelectValue placeholder="Selecione uma espécie..." />
            </SelectTrigger>
            <SelectContent>
              {defaultEspecies.map((esp) => (
                <SelectItem key={esp.value} value={esp.value}>{esp.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-sm">Gênero</Label>
          <Input value={form.genero} onChange={(e) => set("genero", e.target.value)} className="mt-1 h-12" placeholder="Ex: Handroanthus" />
        </div>
        <div>
          <Label className="text-sm">Espécie (nome científico)</Label>
          <Input value={form.especie} onChange={(e) => set("especie", e.target.value)} className="mt-1 h-12" placeholder="Ex: chrysotrichus" />
        </div>
      </div>

      <hr className="border-border dark:border-white/10" />

      {/* Biometria */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Biometria</h3>
        <div>
          <Label className="text-sm">Nº de Identificação *</Label>
          <Input value={form.numIdentificacao} onChange={(e) => set("numIdentificacao", e.target.value)} className="mt-1 h-12" placeholder="Ex: MAT-001" />
        </div>
        <div>
          <Label className="text-sm">Altura (m)</Label>
          <Input value={form.altura} onChange={(e) => set("altura", e.target.value)} className="mt-1 h-12" placeholder="Ex: 15.5" />
        </div>
        <div>
          <Label className="text-sm">Circunferência (cm)</Label>
          <Input value={form.circunferencia} onChange={(e) => set("circunferencia", e.target.value)} className="mt-1 h-12" placeholder="Ex: 120" />
        </div>
        <div>
          <Label className="text-sm">Diâmetro (m)</Label>
          <Input value={form.diametro} onChange={(e) => set("diametro", e.target.value)} className="mt-1 h-12" placeholder="Ex: 0.38" />
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            checked={form.manterPeriodos}
            onCheckedChange={(v) => set("manterPeriodos", !!v)}
            className="data-[state=checked]:bg-[#0F3D26] data-[state=checked]:border-[#0F3D26]"
          />
          <Label className="text-sm cursor-pointer">Manter períodos de floração/frutificação padrão?</Label>
        </div>
      </div>

      <hr className="border-border dark:border-white/10" />

      {/* Localização */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Localização</h3>
        <div>
          <Label className="text-sm">Latitude *</Label>
          <Input value={form.latitude} onChange={(e) => set("latitude", e.target.value)} className="mt-1 h-12" placeholder="Ex: -23.550520" />
        </div>
        <div>
          <Label className="text-sm">Longitude *</Label>
          <Input value={form.longitude} onChange={(e) => set("longitude", e.target.value)} className="mt-1 h-12" placeholder="Ex: -46.633308" />
        </div>
        <Button variant="outline" className="w-full h-12 gap-2">
          <MapPin className="w-4 h-4" />
          Preencher pela localização atual
        </Button>
        <div>
          <Label className="text-sm mb-2 block">Matriz isolada?</Label>
          <div className="grid grid-cols-4 gap-2">
            {["Isolada", "Borda", "Trilha", "Dentro"].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => set("matrizIsolada", opt)}
                className={`py-2.5 rounded-md text-xs font-medium border transition-all duration-200 ${
                  form.matrizIsolada === opt
                    ? "bg-[#0F3D26] text-white border-[#0F3D26]"
                    : "bg-background border-border text-foreground"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <Label className="text-sm">Em Local de coleta?</Label>
          <Switch checked={form.emLocalColeta} onCheckedChange={(v) => set("emLocalColeta", v)} />
        </div>
        <div>
          <Label className="text-sm">Endereço</Label>
          <Input value={form.endereco} onChange={(e) => set("endereco", e.target.value)} className="mt-1 h-12" placeholder="Ex: Rua das Flores, 123" />
        </div>
        <div>
          <Label className="text-sm">Cidade</Label>
          <Input value={form.cidade} onChange={(e) => set("cidade", e.target.value)} className="mt-1 h-12" placeholder="Ex: São Paulo" />
        </div>
        <div>
          <Label className="text-sm">Estado</Label>
          <Select value={form.estado} onValueChange={(v) => set("estado", v)}>
            <SelectTrigger className="mt-1 h-12"><SelectValue placeholder="Selecione..." /></SelectTrigger>
            <SelectContent>
              {["SP", "RJ", "MG", "PR", "SC", "RS", "BA", "ES", "GO", "MT", "MS", "PA", "AM", "CE", "PE"].map((uf) => (
                <SelectItem key={uf} value={uf}>{uf}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <hr className="border-border dark:border-white/10" />

      {/* Fonte de Sementes */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Fonte de Sementes</h3>
        <div>
          <Label className="text-sm mb-2 block">Origem</Label>
          <div className="flex gap-4">
            {["Natural", "Plantada"].map((opt) => (
              <label key={opt} className="flex items-center gap-2 cursor-pointer">
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${form.origem === opt ? "border-[#E7000B]" : "border-muted-foreground"}`}>
                  {form.origem === opt && <div className="w-2 h-2 rounded-full bg-[#E7000B]" />}
                </div>
                <span className="text-sm">{opt}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <Label className="text-sm mb-2 block">Categoria</Label>
          <div className="space-y-3">
            {[
              { key: "categoriaIdentificada", label: "Identificada", desc: "Identificação taxonômica confirmada" },
              { key: "categoriaSelecionada", label: "Selecionada", desc: "Avaliada por características desejáveis" },
              { key: "categoriaQualificada", label: "Qualificada", desc: "Com controle de procedência" },
              { key: "categoriaTestada", label: "Testada", desc: "Testada cientificamente" },
            ].map((cat) => (
              <label key={cat.key} className="flex items-start gap-2 cursor-pointer">
                <Checkbox
                  checked={(form as any)[cat.key]}
                  onCheckedChange={(v) => set(cat.key, !!v)}
                  className="mt-0.5"
                />
                <div>
                  <span className="text-sm font-medium">{cat.label}</span>
                  <p className="text-xs text-muted-foreground">{cat.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-5">
      <div>
        <Label className="text-sm mb-2 block">Coleta de Exsicata</Label>
        <div className="flex gap-4">
          {["Sim", "Não"].map((opt) => (
            <label key={opt} className="flex items-center gap-2 cursor-pointer">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${form.coletaExsicata === opt ? "border-[#E7000B]" : "border-muted-foreground"}`}>
                {form.coletaExsicata === opt && <div className="w-2 h-2 rounded-full bg-[#E7000B]" />}
              </div>
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-sm">Etapa da Fenologia</Label>
        <Select value={form.etapaFenologia} onValueChange={(v) => set("etapaFenologia", v)}>
          <SelectTrigger className="mt-1 h-12"><SelectValue placeholder="Selecione..." /></SelectTrigger>
          <SelectContent>
            <SelectItem value="Florescendo">Florescendo</SelectItem>
            <SelectItem value="Frutificando">Frutificando</SelectItem>
            <SelectItem value="Coletada">Coletada</SelectItem>
            <SelectItem value="Vegetativo">Vegetativo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-sm">Estágio Vegetativo</Label>
        <Select value={form.estagioVegetativo} onValueChange={(v) => set("estagioVegetativo", v)}>
          <SelectTrigger className="mt-1 h-12"><SelectValue placeholder="Selecione..." /></SelectTrigger>
          <SelectContent>
            <SelectItem value="jovem">Jovem</SelectItem>
            <SelectItem value="adulto">Adulto</SelectItem>
            <SelectItem value="senescente">Senescente</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-sm mb-2 block">Densidade da Espécie</Label>
        <div className="flex flex-col gap-2">
          {["Rara", "Média", "Abundante"].map((opt) => (
            <label key={opt} className="flex items-center gap-2 cursor-pointer">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${form.densidadeEspecie === opt ? "border-[#E7000B]" : "border-muted-foreground"}`}>
                {form.densidadeEspecie === opt && <div className="w-2 h-2 rounded-full bg-[#E7000B]" />}
              </div>
              <span className="text-sm">{opt}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-5">
      <div>
        <Label className="text-sm">Unidade Fitogeográfica</Label>
        <Select value={form.unidadeFitogeografica} onValueChange={(v) => set("unidadeFitogeografica", v)}>
          <SelectTrigger className="mt-1 h-12"><SelectValue placeholder="Selecione..." /></SelectTrigger>
          <SelectContent>
            <SelectItem value="floresta_ombrofila_densa">Floresta Ombrófila Densa</SelectItem>
            <SelectItem value="floresta_estacional">Floresta Estacional Semidecidual</SelectItem>
            <SelectItem value="cerrado_sentido_restrito">Cerrado Sentido Restrito</SelectItem>
            <SelectItem value="campo_rupestre">Campo Rupestre</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-sm">Paisagem</Label>
        <Select value={form.paisagem} onValueChange={(v) => set("paisagem", v)}>
          <SelectTrigger className="mt-1 h-12"><SelectValue placeholder="Selecione..." /></SelectTrigger>
          <SelectContent>
            <SelectItem value="mata_ciliar">Mata Ciliar</SelectItem>
            <SelectItem value="encosta">Encosta</SelectItem>
            <SelectItem value="topo_morro">Topo de Morro</SelectItem>
            <SelectItem value="planicie">Planície</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-sm">Tipo de Solo</Label>
        <Select value={form.tipoSolo} onValueChange={(v) => set("tipoSolo", v)}>
          <SelectTrigger className="mt-1 h-12"><SelectValue placeholder="Selecione..." /></SelectTrigger>
          <SelectContent>
            <SelectItem value="latossolo">Latossolo</SelectItem>
            <SelectItem value="argissolo">Argissolo</SelectItem>
            <SelectItem value="neossolo">Neossolo</SelectItem>
            <SelectItem value="cambissolo">Cambissolo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-sm">Outras Observações</Label>
        <Textarea
          placeholder="Insira observações adicionais sobre a matriz..."
          value={form.outrasObservacoes}
          onChange={(e) => set("outrasObservacoes", e.target.value)}
          className="mt-1 min-h-[100px]"
        />
      </div>

      <div>
        <Label className="text-sm">Anexos de Fotos</Label>
        <div className="mt-1 border-2 border-dashed border-border dark:border-white/10 rounded-lg p-6 flex flex-col items-center justify-center text-muted-foreground cursor-pointer hover:bg-muted/30 transition-colors">
          <Upload className="w-5 h-5 mb-1" />
          <span className="text-sm">Clique para adicionar fotos</span>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    if (step === 0) return renderStep0();
    if (step === 1) return renderStep1();
    return renderStep2();
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[92vh] dark:bg-[#1E2621] dark:border-white/10">
        <DrawerHeader className="text-left border-b border-border dark:border-white/10 pb-3">
          <div className="flex items-center justify-between">
            <DrawerTitle className="text-lg font-semibold text-foreground">
              {isEdit ? "Editar Matriz" : "Nova Matriz"}
            </DrawerTitle>
            <span className="text-xs text-muted-foreground">
              {step + 1} / {tabs.length}
            </span>
          </div>
          {/* Step indicator */}
          <div className="flex gap-1 mt-2">
            {tabs.map((tab, i) => (
              <button
                key={tab}
                onClick={() => setStep(i)}
                className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
                  i <= step ? "bg-[#0F3D26]" : "bg-muted"
                }`}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-1">{tabs[step]}</p>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {renderContent()}
        </div>

        <DrawerFooter className="border-t border-border dark:border-white/10 pt-3">
          <div className="flex gap-3 w-full">
            {step > 0 && (
              <Button variant="outline" className="flex-1 h-12" onClick={() => setStep(step - 1)}>
                <ChevronLeft className="w-4 h-4 mr-1" /> Voltar
              </Button>
            )}
            {step < tabs.length - 1 ? (
              <Button
                className="flex-1 h-12 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white text-base font-semibold"
                onClick={() => setStep(step + 1)}
              >
                Próximo <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button
                className="flex-1 h-12 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white text-base font-semibold"
                onClick={handleSave}
              >
                {isEdit ? "Salvar Alterações" : "Salvar Matriz"}
              </Button>
            )}
          </div>
          {step === 0 && (
            <Button variant="outline" className="w-full h-12" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
          )}
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
