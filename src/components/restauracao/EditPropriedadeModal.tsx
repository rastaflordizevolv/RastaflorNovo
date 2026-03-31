import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ChevronLeft, CheckCircle2, AlertCircle, FileText, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { AdicionarAreaModal } from "@/components/restauracao/AdicionarAreaModal";
import { useIsMobile } from "@/hooks/use-mobile";
import { useCreatePropriedade, useUpdatePropriedade } from "@/hooks/useColetaData";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

// ── Mask helpers ──
function maskCEP(value: string) {
  return value.replace(/\D/g, "").replace(/(\d{5})(\d)/, "$1-$2").slice(0, 9);
}
function maskCPF(value: string) {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
    .slice(0, 14);
}
function maskTelefone(value: string) {
  const d = value.replace(/\D/g, "");
  if (d.length <= 10) return d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2");
  return d.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2").slice(0, 15);
}

const ESTADOS_BR = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA",
  "PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
];

const steps = [
  "Dados Gerais",
  "Proprietário(s)",
  "Áreas de Restauração",
  "Documentos",
];

interface DocFile {
  name: string;
  url: string;
  size: number;
  uploadedAt: string;
}

const tiposArea = [
  "APP (Área de Preservação Permanente)",
  "RL (Reserva Legal)",
  "Compensação Ambiental",
  "Restauração Voluntária",
];

interface AreaRestaura {
  nome: string;
  tamanho: string;
  tipo: string;
}

interface EditPropriedadeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  propriedade?: any;
}

export function EditPropriedadeModal({ open, onOpenChange, propriedade }: EditPropriedadeModalProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [editingAreaIndex, setEditingAreaIndex] = useState<number | null>(null);
  const [mobileShowContent, setMobileShowContent] = useState(false);
  const [documentos, setDocumentos] = useState<DocFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const isMobile = useIsMobile();
  const isEditing = !!propriedade;
  const title = isEditing ? "Editar Propriedade" : "Nova Propriedade";
  const createPropriedade = useCreatePropriedade();
  const updatePropriedade = useUpdatePropriedade();

  const [dados, setDados] = useState({
    nome: propriedade?.nome || "",
    cep: "",
    numero: "",
    logradouro: propriedade?.endereco || "",
    complemento: "",
    cidade: propriedade?.municipio || "",
    estado: propriedade?.estado || "",
    bairro: "",
    latitude: "",
    longitude: "",
  });

  const [proprietarios, setProprietarios] = useState([
    { nome: "", cpf: "", telefone: "", email: "" },
  ]);

  const [areas, setAreas] = useState<AreaRestaura[]>([]);

  // ── Step completion checks ──
  const isStep0Complete = !!dados.nome && !!dados.cidade && !!dados.estado;
  const isStep1Complete = proprietarios.some(p => !!p.nome);
  const isStep2Complete = areas.length > 0;
  const isStep3Complete = documentos.length > 0;

  const stepCompletion = [isStep0Complete, isStep1Complete, isStep2Complete, isStep3Complete];

  const handleOpenAddArea = () => {
    setEditingAreaIndex(null);
    setAreaModalOpen(true);
  };

  const handleSaveArea = (area: AreaRestaura) => {
    if (editingAreaIndex !== null) {
      const updated = [...areas];
      updated[editingAreaIndex] = area;
      setAreas(updated);
    } else {
      setAreas([...areas, area]);
    }
    setAreaModalOpen(false);
    setEditingAreaIndex(null);
  };

  const removeArea = (index: number) => {
    setAreas(areas.filter((_, i) => i !== index));
  };

  const updateArea = (index: number, field: keyof AreaRestaura, value: string) => {
    const updated = [...areas];
    updated[index][field] = value;
    setAreas(updated);
  };

  const addProprietario = () => {
    setProprietarios([...proprietarios, { nome: "", cpf: "", telefone: "", email: "" }]);
  };

  const removeProprietario = (index: number) => {
    setProprietarios(proprietarios.filter((_, i) => i !== index));
  };

  const updateProprietarioField = (index: number, field: string, value: string) => {
    const updated = [...proprietarios];
    (updated[index] as any)[field] = value;
    setProprietarios(updated);
  };

  const handleClose = () => {
    setActiveStep(0);
    setAreaModalOpen(false);
    setEditingAreaIndex(null);
    setMobileShowContent(false);
    onOpenChange(false);
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const filePath = `propriedades/${Date.now()}_${file.name}`;
        const { error } = await supabase.storage
          .from("documentos")
          .upload(filePath, file);
        if (error) {
          toast.error(`Erro no upload: ${error.message}`);
          continue;
        }
        const { data: urlData } = supabase.storage
          .from("documentos")
          .getPublicUrl(filePath);
        setDocumentos(prev => [...prev, {
          name: file.name,
          url: urlData.publicUrl,
          size: file.size,
          uploadedAt: new Date().toISOString(),
        }]);
      }
      toast.success("Documento(s) enviado(s) com sucesso.");
    } catch (err: any) {
      toast.error(err.message || "Falha no upload.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeDocumento = (index: number) => {
    setDocumentos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSavePropriedade = () => {
    // Validate required fields
    const missing: string[] = [];
    if (!dados.nome.trim()) missing.push("Nome");
    if (!dados.cidade.trim()) missing.push("Cidade");
    if (!dados.estado.trim()) missing.push("Estado");

    if (missing.length > 0) {
      toast.error(`Preencha os campos obrigatórios: ${missing.join(", ")}`);
      if (!isStep0Complete) setActiveStep(0);
      return;
    }

    const coordenadas = dados.latitude && dados.longitude ? `${dados.latitude}, ${dados.longitude}` : undefined;
    const areaTotal = areas.reduce((acc, a) => acc + (parseFloat(a.tamanho) || 0), 0);
    const proprietariosStr = proprietarios.map(p => p.nome).filter(Boolean).join(", ");
    const areasStr = areas.map(a => a.nome).filter(Boolean).join(", ");

    const onSaveSuccess = () => {
      // Check what's still missing for a complete registration
      const pendingItems: string[] = [];
      if (!proprietarios.some(p => !!p.nome)) pendingItems.push("Proprietário(s)");
      if (areas.length === 0) pendingItems.push("Áreas de Restauração");
      if (documentos.length === 0) pendingItems.push("Documentos");

      if (pendingItems.length > 0) {
        toast.warning(`Cadastro pendente — faltam: ${pendingItems.join(", ")}`, { duration: 5000 });
      }
      handleClose();
    };

    if (isEditing) {
      updatePropriedade.mutate(
        {
          id: propriedade.id,
          nome: dados.nome.trim(),
          municipio: dados.cidade.trim(),
          estado: dados.estado.trim(),
          coordenadas_gps: coordenadas,
          area_total: areaTotal || undefined,
          num_areas: areas.length,
          proprietarios: proprietariosStr || undefined,
          areas_associadas: areasStr || undefined,
        },
        { onSuccess: onSaveSuccess }
      );
    } else {
      createPropriedade.mutate(
        {
          nome: dados.nome.trim(),
          municipio: dados.cidade.trim(),
          estado: dados.estado.trim(),
          coordenadas_gps: coordenadas,
          area_total: areaTotal || undefined,
          num_areas: areas.length,
          proprietarios: proprietariosStr || undefined,
          areas_associadas: areasStr || undefined,
        },
        { onSuccess: onSaveSuccess }
      );
    }
  };

  const handleOpenEditArea = (index: number) => {
    setEditingAreaIndex(index);
    setAreaModalOpen(true);
  };

  const handleCloseAreaModal = (openState: boolean) => {
    setAreaModalOpen(openState);
    if (!openState) setEditingAreaIndex(null);
  };

  const handleMobileSelectStep = (index: number) => {
    setActiveStep(index);
    setMobileShowContent(true);
  };

  const handleMobileBack = () => {
    setMobileShowContent(false);
  };

  const StepIndicator = ({ index }: { index: number }) => {
    const complete = stepCompletion[index];
    return complete ? (
      <CheckCircle2 className="w-4 h-4 text-[#016630] shrink-0" />
    ) : (
      <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
    );
  };

  // Shared content renderer
  const renderStepContent = () => (
    <>
      {activeStep === 0 && (
        <div className="space-y-4">
          <div>
            <Label>Nome da Propriedade <span className="text-destructive">*</span></Label>
            <Input value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} placeholder="Fazenda São José" maxLength={100} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>CEP</Label>
              <Input
                value={dados.cep}
                onChange={(e) => setDados({ ...dados, cep: maskCEP(e.target.value) })}
                placeholder="00000-000"
                maxLength={9}
              />
            </div>
            <div><Label>Número</Label><Input value={dados.numero} onChange={(e) => setDados({ ...dados, numero: e.target.value })} placeholder="123" maxLength={10} /></div>
          </div>
          <div><Label>Logradouro</Label><Input value={dados.logradouro} onChange={(e) => setDados({ ...dados, logradouro: e.target.value })} placeholder="Estrada Municipal 123, Km 5" maxLength={200} /></div>
          <div><Label>Complemento</Label><Input value={dados.complemento} onChange={(e) => setDados({ ...dados, complemento: e.target.value })} placeholder="Apto, Bloco..." maxLength={100} /></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Cidade <span className="text-destructive">*</span></Label>
              <Input value={dados.cidade} onChange={(e) => setDados({ ...dados, cidade: e.target.value })} placeholder="Paraíba do Sul" maxLength={100} />
            </div>
            <div>
              <Label>Estado <span className="text-destructive">*</span></Label>
              <Select value={dados.estado} onValueChange={(v) => setDados({ ...dados, estado: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o estado" />
                </SelectTrigger>
                <SelectContent>
                  {ESTADOS_BR.map(uf => (
                    <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div><Label>Bairro</Label><Input value={dados.bairro} onChange={(e) => setDados({ ...dados, bairro: e.target.value })} placeholder="Setor Rural" maxLength={100} /></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><Label>Latitude</Label><Input value={dados.latitude} onChange={(e) => setDados({ ...dados, latitude: e.target.value })} placeholder="-22.1234" /></div>
            <div><Label>Longitude</Label><Input value={dados.longitude} onChange={(e) => setDados({ ...dados, longitude: e.target.value })} placeholder="-43.5678" /></div>
          </div>
        </div>
      )}

      {activeStep === 1 && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">Gerencie os proprietários desta propriedade</p>
            <Button onClick={addProprietario} className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-1" /> Adicionar Proprietário
            </Button>
          </div>
          {proprietarios.map((p, i) => (
            <div key={i} className="border border-border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">Proprietário</span>
                {proprietarios.length > 1 && (
                  <button onClick={() => removeProprietario(i)} className="text-[#E7000B] hover:text-[#E7000B]/80">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><Label className="text-xs">Nome</Label><Input value={p.nome} onChange={(e) => updateProprietarioField(i, "nome", e.target.value)} placeholder="José Silva" maxLength={100} /></div>
                <div>
                  <Label className="text-xs">CPF</Label>
                  <Input
                    value={p.cpf}
                    onChange={(e) => updateProprietarioField(i, "cpf", maskCPF(e.target.value))}
                    placeholder="000.000.000-00"
                    maxLength={14}
                  />
                </div>
                <div>
                  <Label className="text-xs">Telefone</Label>
                  <Input
                    value={p.telefone}
                    onChange={(e) => updateProprietarioField(i, "telefone", maskTelefone(e.target.value))}
                    placeholder="(00) 00000-0000"
                    maxLength={15}
                  />
                </div>
                <div><Label className="text-xs">Email</Label><Input value={p.email} onChange={(e) => updateProprietarioField(i, "email", e.target.value)} placeholder="email@exemplo.com" maxLength={100} /></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeStep === 2 && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">Defina as áreas específicas para restauração</p>
            <Button onClick={handleOpenAddArea} className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-1" /> Adicionar Área
            </Button>
          </div>
          {areas.length === 0 ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground text-sm">
              Nenhuma área cadastrada
            </div>
          ) : (
            areas.map((area, i) => (
              <div key={i} className="border border-border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">Área #{i + 1}</span>
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleOpenEditArea(i)} className="text-muted-foreground hover:text-foreground transition-colors">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button onClick={() => removeArea(i)} className="text-[#E7000B] hover:text-[#E7000B]/80 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs">Nome da Área</Label>
                    <Input value={area.nome} onChange={(e) => updateArea(i, "nome", e.target.value)} placeholder="Ex: APP, Reserva Legal" />
                  </div>
                  <div>
                    <Label className="text-xs">Tamanho (hectares)</Label>
                    <Input value={area.tamanho} onChange={(e) => updateArea(i, "tamanho", e.target.value)} placeholder="0.00" />
                  </div>
                  <div>
                    <Label className="text-xs">Tipo</Label>
                    <Select value={area.tipo} onValueChange={(v) => updateArea(i, "tipo", v)}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        {tiposArea.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeStep === 3 && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">Anexe documentos relevantes da propriedade</p>
            <label>
              <input type="file" className="hidden" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={handleDocUpload} disabled={uploading} />
              <Button variant="outline" className="gap-2 cursor-pointer" asChild disabled={uploading}>
                <span>
                  <Upload className="w-4 h-4" />
                  {uploading ? "Enviando..." : "Fazer Upload"}
                </span>
              </Button>
            </label>
          </div>

          {documentos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground text-sm space-y-3">
              <Upload className="w-10 h-10" />
              <p>Nenhum documento anexado</p>
            </div>
          ) : (
            <div className="space-y-2">
              {documentos.map((doc, i) => (
                <div key={i} className="flex items-center gap-3 border border-border rounded-lg p-3">
                  <FileText className="w-5 h-5 text-[#016630] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{doc.name}</p>
                    <p className="text-xs text-muted-foreground">{(doc.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button onClick={() => removeDocumento(i)} className="text-[#E7000B] hover:text-[#E7000B]/80 transition-colors shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );

  return (
    <>
    <Dialog open={open && !areaModalOpen} onOpenChange={handleClose}>
      <DialogContent className={cn(
        "p-0 gap-0 overflow-hidden [&>button]:hidden",
        isMobile
          ? "max-w-[95vw] w-full max-h-[85vh]"
          : "max-w-4xl max-h-[90vh]"
      )}>
        {isMobile ? (
          <div className="flex flex-col h-[80vh]">
            {!mobileShowContent ? (
              <>
                <div className="bg-[#0F3D26] px-4 py-4 flex items-center justify-between">
                  <h2 className="text-white text-base font-bold">{title}</h2>
                  <button onClick={handleClose} className="text-white/80 hover:text-white transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4">
                  <p className="text-xs text-muted-foreground mb-4">
                    {isEditing
                      ? "Edite as informações da propriedade"
                      : "Preencha as informações da propriedade"}
                  </p>
                  <nav className="space-y-2">
                    {steps.map((step, i) => (
                      <button
                        key={step}
                        onClick={() => handleMobileSelectStep(i)}
                        className={cn(
                          "w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-between",
                          activeStep === i && mobileShowContent
                            ? "bg-[#0F3D26] text-white"
                            : "text-foreground hover:bg-muted border border-border"
                        )}
                      >
                        <span>{step}</span>
                        <div className="flex items-center gap-2">
                          <StepIndicator index={i} />
                          <ChevronLeft className="w-4 h-4 rotate-180" />
                        </div>
                      </button>
                    ))}
                  </nav>
                </div>
                <div className="mt-auto flex items-center justify-end gap-3 px-4 py-4 border-t border-border">
                  <Button variant="outline" onClick={handleClose} className="flex-1">Cancelar</Button>
                  <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white flex-1" onClick={handleSavePropriedade} disabled={createPropriedade.isPending || updatePropriedade.isPending}>
                    {(createPropriedade.isPending || updatePropriedade.isPending) ? "Salvando..." : "Salvar"}
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="bg-[#0F3D26] px-4 py-4 flex items-center gap-3">
                  <button onClick={handleMobileBack} className="text-white/80 hover:text-white transition-colors">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <h3 className="text-white text-base font-semibold flex-1">{steps[activeStep]}</h3>
                  <button onClick={handleClose} className="text-white/80 hover:text-white transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex-1 p-4 overflow-y-auto">
                  {renderStepContent()}
                </div>
                <div className="flex items-center justify-between gap-3 px-4 py-4 border-t border-border">
                  <Button variant="outline" onClick={handleMobileBack}>
                    <ChevronLeft className="w-4 h-4 mr-1" /> Voltar
                  </Button>
                  <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white" onClick={() => {
                    if (activeStep < steps.length - 1) {
                      setActiveStep(activeStep + 1);
                    } else {
                      handleSavePropriedade();
                    }
                  }} disabled={createPropriedade.isPending || updatePropriedade.isPending}>
                    {activeStep < steps.length - 1 ? "Próximo" : (createPropriedade.isPending || updatePropriedade.isPending) ? "Salvando..." : "Salvar"}
                  </Button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex h-[80vh] max-h-[80vh]">
            <div className="w-56 shrink-0 border-r border-border p-6 flex flex-col">
              <h2 className="text-lg font-bold text-foreground">{title}</h2>
              <p className="text-xs text-muted-foreground mt-1 mb-6">
                {isEditing
                  ? "Edite as informações da propriedade usando a navegação lateral"
                  : "Preencha as informações usando a navegação lateral"}
              </p>
              <nav className="space-y-1">
                {steps.map((step, i) => (
                  <button
                    key={step}
                    onClick={() => setActiveStep(i)}
                    className={cn(
                      "w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-between gap-2",
                      activeStep === i
                        ? "bg-[#0F3D26] text-white"
                        : "text-muted-foreground hover:bg-muted"
                    )}
                  >
                    <span>{step}</span>
                    {activeStep !== i && <StepIndicator index={i} />}
                  </button>
                ))}
              </nav>
            </div>

            <div className="flex-1 flex flex-col min-h-0">
              <div className="bg-[#0F3D26] px-6 py-4 flex items-center justify-between">
                <h3 className="text-white text-lg font-semibold">{steps[activeStep]}</h3>
                <button onClick={handleClose} className="text-white/80 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 p-6 overflow-y-auto">
                {renderStepContent()}
              </div>
              <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border">
                <Button variant="outline" onClick={handleClose}>Cancelar</Button>
                <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white" onClick={handleSavePropriedade} disabled={createPropriedade.isPending || updatePropriedade.isPending}>
                  {(createPropriedade.isPending || updatePropriedade.isPending) ? "Salvando..." : "Salvar Alterações"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>

    <AdicionarAreaModal
      open={open && areaModalOpen}
      onOpenChange={handleCloseAreaModal}
      nomePropriedade={dados.nome || "Nova Propriedade"}
      areaData={editingAreaIndex !== null ? areas[editingAreaIndex] : undefined}
      onSave={handleSaveArea}
    />
    </>
  );
}
