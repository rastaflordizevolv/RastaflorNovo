import { useState, useRef } from "react";
import { ChevronLeft, Plus, Fuel, Wrench, Leaf, UtensilsCrossed, Package, Camera, Receipt, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription,
} from "@/components/ui/drawer";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDespesas, uploadComprovante, type IDespesa } from "@/hooks/useDespesas";

type Categoria = "Combustível" | "Alimentação" | "Ferramentas" | "Insumos" | "Outros";

const categoriaIcons: Record<Categoria, React.ElementType> = {
  "Combustível": Fuel,
  "Alimentação": UtensilsCrossed,
  "Ferramentas": Wrench,
  "Insumos": Leaf,
  "Outros": Package,
};

const categorias = Object.keys(categoriaIcons) as Categoria[];

export default function Despesas() {
  const navigate = useNavigate();
  const { despesas, isLoading, createDespesa, updateDespesa, deleteDespesa, isCreating, isUpdating, isDeleting } = useDespesas();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [categoria, setCategoria] = useState("");
  const [valor, setValor] = useState("");
  const [data, setData] = useState("");
  const [descricao, setDescricao] = useState("");
  const [comprovanteUrl, setComprovanteUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [editingDespesa, setEditingDespesa] = useState<IDespesa | null>(null);
  const [isViewMode, setIsViewMode] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Monthly total
  const now = new Date();
  const totalMes = despesas
    .filter((d) => {
      const dt = new Date(d.data_despesa);
      return dt.getMonth() === now.getMonth() && dt.getFullYear() === now.getFullYear();
    })
    .reduce((sum, d) => sum + Number(d.valor), 0);

  const resetForm = () => {
    setCategoria(""); setValor(""); setData(""); setDescricao(""); setComprovanteUrl(null);
    setEditingDespesa(null); setIsViewMode(false);
  };

  const handleEnviar = async () => {
    if (!categoria || !valor || !data) return;
    if (editingDespesa) {
      await updateDespesa({ id: editingDespesa.id, categoria, valor: Number(valor), data_despesa: data, descricao, comprovante_url: comprovanteUrl || undefined });
    } else {
      await createDespesa({ categoria, valor: Number(valor), data_despesa: data, descricao, comprovante_url: comprovanteUrl || undefined });
    }
    setDrawerOpen(false);
    resetForm();
  };

  const handleCardClick = (despesa: IDespesa) => {
    setEditingDespesa(despesa);
    setCategoria(despesa.categoria);
    setValor(String(despesa.valor));
    setData(despesa.data_despesa);
    setDescricao(despesa.descricao || "");
    setComprovanteUrl(despesa.comprovante_url);
    setIsViewMode(true);
    setDrawerOpen(true);
  };

  const handleNewDespesa = () => { resetForm(); setDrawerOpen(true); };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const url = await uploadComprovante(file);
      setComprovanteUrl(url);
    } catch {
      // toast handled inside hook
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!editingDespesa) return;
    await deleteDespesa(editingDespesa.id);
    setDeleteDialogOpen(false);
    setDrawerOpen(false);
    resetForm();
  };

  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-[#121212] pb-32">
      {/* Header */}
      <div
        className="bg-[#0F3D26] text-white px-4 py-4 flex items-center justify-between"
        style={{ paddingTop: "calc(env(safe-area-inset-top) + 16px)" }}
      >
        <button onClick={() => navigate(-1)} className="p-1"><ChevronLeft className="w-6 h-6" /></button>
        <h1 className="text-lg font-bold">Minhas Despesas</h1>
        <ThemeToggle />
      </div>

      <div className="px-4 pt-4 space-y-4">
        {/* Resumo */}
        <div className="bg-[#0F3D26] rounded-xl p-4 text-white">
          <p className="text-sm opacity-80">Total Enviado no Mês</p>
          <p className="text-2xl font-bold mt-1">R$ {totalMes.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
          <div className="flex items-center gap-2 mt-2">
            <Receipt className="w-4 h-4 opacity-70" />
            <span className="text-xs opacity-70">{despesas.length} despesas registradas</span>
          </div>
        </div>

        {/* Lista */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground mb-3">Histórico</h2>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
            </div>
          ) : despesas.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Nenhuma despesa registrada ainda.</p>
          ) : (
            <div className="space-y-3">
              {despesas.map((d) => {
                const Icon = categoriaIcons[d.categoria as Categoria] || Package;
                return (
                  <div
                    key={d.id}
                    onClick={() => handleCardClick(d)}
                    className="bg-card dark:bg-[#1E2621] border border-border rounded-xl p-4 flex items-center gap-3 transition-all duration-200 hover:shadow-md active:scale-[0.98] cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#0F3D26]/10 dark:bg-white/10 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#0F3D26] dark:text-[#4ADE80]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{d.descricao || d.categoria}</p>
                      <p className="text-xs text-muted-foreground">{d.categoria} · {new Date(d.data_despesa).toLocaleDateString("pt-BR")}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-foreground">R$ {Number(d.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
                      <Badge className={d.status === "Enviado" ? "bg-[#DBFCE7] text-[#016630] hover:bg-[#DBFCE7] text-[10px] mt-0.5" : "bg-[#FEF9C2] text-[#1A1A1A] hover:bg-[#FEF9C2] text-[10px] mt-0.5"}>
                        {d.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* FAB */}
      <button
        onClick={handleNewDespesa}
        className="fixed bottom-24 right-4 z-40 w-14 h-14 rounded-full bg-[#0F3D26] text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Drawer */}
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent className="bg-card dark:bg-[#1E2621] max-h-[85vh]">
          <DrawerHeader className="text-left pb-2">
            <DrawerTitle className="text-foreground text-lg">
              {isViewMode ? "Detalhes da Despesa" : editingDespesa ? "Editar Despesa" : "Nova Despesa"}
            </DrawerTitle>
            <DrawerDescription className="text-muted-foreground text-sm">
              {isViewMode ? `${editingDespesa?.categoria} · ${editingDespesa?.status}` : "Registre sua despesa de campo"}
            </DrawerDescription>
          </DrawerHeader>

          <div className="px-4 pb-6 space-y-4 overflow-y-auto">
            <div className="space-y-1.5">
              <Label className="text-foreground">Categoria {!isViewMode && "*"}</Label>
              <Select value={categoria} onValueChange={setCategoria} disabled={isViewMode}>
                <SelectTrigger className="bg-background dark:bg-[#121212]"><SelectValue placeholder="Selecione a categoria" /></SelectTrigger>
                <SelectContent>
                  {categorias.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-foreground">Valor (R$) {!isViewMode && "*"}</Label>
              <Input type="number" inputMode="decimal" placeholder="Ex: 150.00" value={valor} onChange={(e) => setValor(e.target.value)} className="bg-background dark:bg-[#121212]" readOnly={isViewMode} />
            </div>

            <div className="space-y-1.5">
              <Label className="text-foreground">Data da Despesa {!isViewMode && "*"}</Label>
              <Input type="date" value={data} onChange={(e) => setData(e.target.value)} className="bg-background dark:bg-[#121212]" readOnly={isViewMode} />
            </div>

            <div className="space-y-1.5">
              <Label className="text-foreground">Descrição {!isViewMode && "*"}</Label>
              <Input placeholder="Ex: Diesel para transporte" value={descricao} onChange={(e) => setDescricao(e.target.value)} className="bg-background dark:bg-[#121212]" readOnly={isViewMode} />
            </div>

            {/* Comprovante */}
            <div className="space-y-2">
              <Label className="text-foreground">Comprovante</Label>
              <input ref={fileInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileUpload} />
              {comprovanteUrl ? (
                <div className="border-2 border-dashed border-[#0F3D26]/30 rounded-xl p-3 flex items-center gap-3 bg-[#DBFCE7]/30 dark:bg-[#0F3D26]/20">
                  <img src={comprovanteUrl} alt="Comprovante" className="w-12 h-12 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">Comprovante anexado</p>
                  </div>
                  {!isViewMode && (
                    <button onClick={() => setComprovanteUrl(null)} className="text-xs text-[#E7000B] font-medium">Remover</button>
                  )}
                </div>
              ) : !isViewMode ? (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-full border-2 border-dashed border-border rounded-xl p-4 flex items-center justify-center gap-2 text-[#0F3D26] dark:text-[#4ADE80] hover:bg-[#0F3D26]/5 transition-colors active:scale-[0.98]"
                >
                  <Camera className="w-5 h-5" />
                  <span className="text-sm font-semibold">{uploading ? "Enviando..." : "📸 Fotografar Recibo"}</span>
                </button>
              ) : (
                <p className="text-sm text-muted-foreground">Nenhum comprovante anexado</p>
              )}
            </div>

            {isViewMode ? (
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setIsViewMode(false)} className="flex-1 h-12 text-base font-semibold">Editar</Button>
                <Button variant="destructive" onClick={() => setDeleteDialogOpen(true)} className="h-12 px-4" disabled={isDeleting}>
                  <Trash2 className="w-5 h-5" />
                </Button>
                <Button onClick={() => { setDrawerOpen(false); resetForm(); }} className="flex-1 bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white h-12 text-base font-semibold">Fechar</Button>
              </div>
            ) : (
              <Button onClick={handleEnviar} disabled={isCreating || isUpdating || !categoria || !valor || !data} className="w-full bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white h-12 text-base font-semibold mt-2">
                {isCreating || isUpdating ? "Salvando..." : editingDespesa ? "Salvar Alterações" : "Enviar Despesa"}
              </Button>
            )}
          </div>
        </DrawerContent>
      </Drawer>

      {/* Delete confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir despesa?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-[#E7000B] hover:bg-[#E7000B]/90">Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
