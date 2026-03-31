import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { RestauracaoTopbar } from "@/components/restauracao/RestauracaoTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { EditPropriedadeModal } from "@/components/restauracao/EditPropriedadeModal";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Plus, MapPin, AlertTriangle, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Propriedades() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const empresaId = useEmpresaId();
  const [busca, setBusca] = useState("");
  const [dicasOpen, setDicasOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: propriedades = [], isLoading } = useQuery({
    queryKey: ["propriedades", empresaId, busca],
    queryFn: async () => {
      let q = supabase.from("propriedades").select("*").order("created_at", { ascending: false });
      if (busca) q = q.ilike("nome", `%${busca}%`);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
    enabled: !!empresaId,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("propriedades").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["propriedades"] });
      toast.success("Propriedade excluída!");
      setDeleteId(null);
    },
    onError: () => toast.error("Erro ao excluir propriedade."),
  });

  const deletingProp = propriedades.find((p) => p.id === deleteId);

  return (
    <>
      <RestauracaoTopbar onDicasClick={() => setDicasOpen(true)} />
      <div className="flex-1 p-6 lg:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Propriedades</h1>
          <p className="text-muted-foreground text-sm">Gerencie suas propriedades</p>
          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
            <span>Início</span><span>{">"}</span><span>Propriedades</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Buscar propriedades..." value={busca} onChange={(e) => setBusca(e.target.value)} className="pl-9" />
          </div>
          <Button className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]" onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4 mr-1" /> Nova Propriedade
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Carregando...</div>
        ) : propriedades.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">Nenhuma propriedade encontrada.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {propriedades.map((prop) => (
              <div
                key={prop.id}
                className="bg-card border border-border rounded-xl p-5 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg relative group"
              >
                <div onClick={() => navigate(`/restauracao/propriedades/${prop.id}`)} className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#0F3D26]/10 dark:bg-white/10 flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-[#0F3D26] dark:text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-card-foreground">{prop.nome}</h3>
                      <p className="text-xs text-muted-foreground">{prop.municipio} - {prop.estado}</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Área Total</span>
                      <span className="font-medium text-card-foreground">{prop.area_total ?? 0} ha</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Área Disponível</span>
                      <span className="font-medium text-card-foreground">{prop.area_disponivel ?? 0} ha</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); setDeleteId(prop.id); }}
                  className="absolute top-3 right-3 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-muted dark:hover:bg-white/10 transition-all"
                >
                  <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <EditPropriedadeModal open={modalOpen} onOpenChange={setModalOpen} />
      <ConfirmDeleteDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
        title="Excluir Propriedade"
        description={`Tem certeza que deseja excluir "${deletingProp?.nome}"? Esta ação não pode ser desfeita.`}
        showWarningIcon
        warningMessage="Todos os dados vinculados serão perdidos."
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
      />
      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
      <button onClick={() => setBugOpen(true)} className="fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-[#E7000B] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
        <AlertTriangle className="w-5 h-5" />
      </button>
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </>
  );
}
