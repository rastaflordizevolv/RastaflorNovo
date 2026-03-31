import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Bug, Settings, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/hooks/use-toast";

interface ReportBugModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReportBugModal({ open, onOpenChange }: ReportBugModalProps) {
  const [pagina, setPagina] = useState("");
  const [descricao, setDescricao] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, profile } = useAuth();

  const handleSubmit = async () => {
    if (!pagina.trim() || !descricao.trim()) {
      toast({ title: "Preencha todos os campos obrigatórios", variant: "destructive" });
      return;
    }
    if (!user) {
      toast({ title: "Você precisa estar logado", variant: "destructive" });
      return;
    }

    setLoading(true);
    const { error } = await supabase.from("bugs_reportados").insert({
      titulo: pagina.trim(),
      descricao: descricao.trim(),
      usuario_id: user.id,
      empresa_id: profile?.empresa_id || null,
    });
    setLoading(false);

    if (error) {
      toast({ title: "Erro ao enviar reporte", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: "Bug reportado com sucesso!", description: "Obrigado pelo feedback." });
    setPagina("");
    setDescricao("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden dark:bg-[#1E2621] dark:border-white/10">
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FFE2E2] flex items-center justify-center">
              <Bug className="w-5 h-5 text-[#E7000B]" />
            </div>
            <div>
              <DialogTitle className="text-lg text-foreground">Reportar Bug</DialogTitle>
              <p className="text-sm text-muted-foreground">Descreva o problema encontrado</p>
            </div>
          </div>
        </DialogHeader>

        <div className="px-6 py-5 space-y-5">
          <div>
            <Label className="text-sm font-medium">
              Página do Bug <span className="text-[#E7000B]">*</span>
            </Label>
            <Input
              placeholder="Ex: Dashboard, Propriedades, Coletas..."
              value={pagina}
              onChange={(e) => setPagina(e.target.value)}
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Informe em qual página/tela o bug ocorreu
            </p>
          </div>

          <div>
            <Label className="text-sm font-medium">
              Descreva o bug <span className="text-[#E7000B]">*</span>
            </Label>
            <Textarea
              placeholder="Descreva detalhadamente o problema que você encontrou..."
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              className="mt-1 min-h-[120px]"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Quanto mais detalhes, melhor poderemos ajudar
            </p>
          </div>

          {/* Dicas card */}
          <div className="border border-border dark:border-white/10 rounded-lg p-4 bg-muted/30">
            <div className="flex items-center gap-2 mb-2">
              <Settings className="w-4 h-4 text-muted-foreground" />
              <p className="text-sm font-semibold text-foreground">Dicas para um bom reporte:</p>
            </div>
            <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
              <li>Descreva o que você estava fazendo</li>
              <li>Informe a mensagem de erro (se houver)</li>
              <li>Mencione se o erro é recorrente</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-border dark:border-white/10">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02]"
            onClick={handleSubmit}
            disabled={loading || !pagina.trim() || !descricao.trim()}
          >
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Enviar Reporte
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
