import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { RestauracaoTopbar } from "@/components/restauracao/RestauracaoTopbar";
import { DicasDeUsoModal } from "@/components/restauracao/DicasDeUsoModal";
import { ReportBugModal } from "@/components/coleta/ReportBugModal";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "next-themes";

export default function Configuracoes() {
  const { profile, user } = useAuth();
  const queryClient = useQueryClient();
  const [dicasOpen, setDicasOpen] = useState(false);
  const [bugOpen, setBugOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const { data: prefs } = useQuery({
    queryKey: ["user_preferences", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabase.from("user_preferences").select("*").eq("user_id", user.id).maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const [autoSave, setAutoSave] = useState(true);

  useEffect(() => {
    if (prefs) {
      setAutoSave(prefs.auto_save ?? true);
    }
  }, [prefs]);

  const upsertMutation = useMutation({
    mutationFn: async (payload: any) => {
      if (!user?.id) return;
      const { error } = await supabase.from("user_preferences").upsert(
        { user_id: user.id, ...payload },
        { onConflict: "user_id" }
      );
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user_preferences"] });
      toast.success("Preferências salvas automaticamente!");
    },
    onError: () => toast.error("Erro ao salvar preferências."),
  });

  const debouncedSave = useCallback((payload: any) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      upsertMutation.mutate(payload);
    }, 800);
  }, [upsertMutation]);

  const handleToggle = (field: string, value: boolean, setter: (v: boolean) => void) => {
    setter(value);
    debouncedSave({
      auto_save: field === "auto_save" ? value : autoSave,
    });
  };

  const nameParts = (profile?.nome || "").split(" ");
  const firstName = nameParts[0] || "";
  const lastName = nameParts.slice(1).join(" ") || "";

  return (
    <>
      <RestauracaoTopbar onDicasClick={() => setDicasOpen(true)} />
      <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Configurações</h1>
          <p className="text-muted-foreground text-sm">Gerencie as configurações da plataforma</p>
          <span className="text-xs text-muted-foreground">Início &gt; Configurações</span>
        </div>

        {/* Perfil (Read-Only) */}
        <Card className="dark:bg-[#1E2621] dark:border-white/10">
          <CardContent className="p-6 space-y-5">
            <div>
              <h3 className="text-lg font-bold text-foreground dark:text-white">Perfil do Usuário</h3>
              <p className="text-sm text-muted-foreground dark:text-white/60">Informações pessoais (somente leitura)</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-foreground dark:text-white">Nome</Label>
                <Input value={firstName} disabled className="mt-1 dark:bg-[#1E2621] dark:border-white/10 dark:text-white opacity-70" />
              </div>
              <div>
                <Label className="text-foreground dark:text-white">Sobrenome</Label>
                <Input value={lastName} disabled className="mt-1 dark:bg-[#1E2621] dark:border-white/10 dark:text-white opacity-70" />
              </div>
            </div>
            <div>
              <Label className="text-foreground dark:text-white">Email</Label>
              <Input value={profile?.email || ""} disabled className="mt-1 dark:bg-[#1E2621] dark:border-white/10 dark:text-white opacity-70" />
            </div>
            <div>
              <Label className="text-foreground dark:text-white">Função</Label>
              <Input value={profile?.role || ""} disabled className="mt-1 dark:bg-[#1E2621] dark:border-white/10 dark:text-white opacity-70" />
            </div>
          </CardContent>
        </Card>


        {/* Sistema */}
        <Card className="dark:bg-[#1E2621] dark:border-white/10">
          <CardContent className="p-6 space-y-5">
            <div>
              <h3 className="text-lg font-bold text-foreground dark:text-white">Sistema</h3>
              <p className="text-sm text-muted-foreground dark:text-white/60">Configurações gerais da plataforma</p>
            </div>
            <div className="space-y-0 divide-y divide-border dark:divide-white/10">
              <div className="flex items-center justify-between py-4 first:pt-0">
                <div>
                  <p className="font-semibold text-foreground dark:text-white">Modo Escuro</p>
                  <p className="text-sm text-muted-foreground dark:text-white/60">Interface otimizada para ambientes com pouca luz</p>
                </div>
                <Switch checked={isDark} onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")} className="data-[state=checked]:bg-[#0F3D26]" />
              </div>
              <div className="flex items-center justify-between py-4 last:pb-0">
                <div>
                  <p className="font-semibold text-foreground dark:text-white">Salvamento Automático</p>
                  <p className="text-sm text-muted-foreground dark:text-white/60">Salve automaticamente as alterações</p>
                </div>
                <Switch checked={autoSave} onCheckedChange={(v) => handleToggle("auto_save", v, setAutoSave)} className="data-[state=checked]:bg-[#0F3D26]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <button className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#E7000B] text-white flex items-center justify-center shadow-lg hover:bg-[#E7000B]/90 transition-all duration-300 hover:scale-110 z-40" onClick={() => setBugOpen(true)}>
          <AlertTriangle className="w-6 h-6" />
        </button>
      </div>

      <DicasDeUsoModal open={dicasOpen} onOpenChange={setDicasOpen} />
      <ReportBugModal open={bugOpen} onOpenChange={setBugOpen} />
    </>
  );
}
