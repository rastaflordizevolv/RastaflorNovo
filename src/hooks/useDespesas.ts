import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export interface IDespesa {
  id: string;
  empresa_id: string;
  usuario_id: string;
  categoria: string;
  valor: number;
  data_despesa: string;
  descricao: string | null;
  comprovante_url: string | null;
  status: string;
  created_at: string;
}

interface CreateDespesaInput {
  categoria: string;
  valor: number;
  data_despesa: string;
  descricao?: string;
  comprovante_url?: string;
}

interface UpdateDespesaInput {
  id: string;
  categoria: string;
  valor: number;
  data_despesa: string;
  descricao?: string;
  comprovante_url?: string;
}

export function useDespesas() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["despesas"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("despesas")
        .select("*")
        .order("data_despesa", { ascending: false });
      if (error) throw error;
      return data as IDespesa[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (input: CreateDespesaInput) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      const { data: profile } = await supabase
        .from("users")
        .select("empresa_id")
        .eq("id", user.id)
        .maybeSingle();
      if (!profile?.empresa_id) throw new Error("Empresa não encontrada");

      const { data, error } = await supabase
        .from("despesas")
        .insert({
          empresa_id: profile.empresa_id,
          usuario_id: user.id,
          categoria: input.categoria,
          valor: input.valor,
          data_despesa: input.data_despesa,
          descricao: input.descricao || null,
          comprovante_url: input.comprovante_url || null,
          status: "Enviado",
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["despesas"] });
      toast({ title: "Despesa registrada com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao registrar despesa", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (input: UpdateDespesaInput) => {
      const { data, error } = await supabase
        .from("despesas")
        .update({
          categoria: input.categoria,
          valor: input.valor,
          data_despesa: input.data_despesa,
          descricao: input.descricao || null,
          comprovante_url: input.comprovante_url || null,
        })
        .eq("id", input.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["despesas"] });
      toast({ title: "Despesa atualizada com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao atualizar despesa", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("despesas").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["despesas"] });
      toast({ title: "Despesa excluída com sucesso" });
    },
    onError: (err: Error) => {
      toast({ title: "Erro ao excluir despesa", description: err.message, variant: "destructive" });
    },
  });

  return {
    despesas: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    createDespesa: createMutation.mutateAsync,
    updateDespesa: updateMutation.mutateAsync,
    deleteDespesa: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}

export async function uploadComprovante(file: File): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Usuário não autenticado");

  const { data: profile } = await supabase
    .from("users")
    .select("empresa_id")
    .eq("id", user.id)
    .maybeSingle();

  const empresaId = profile?.empresa_id || "unknown";
  const filePath = `${empresaId}/${Date.now()}_${file.name}`;

  const { error } = await supabase.storage
    .from("comprovantes")
    .upload(filePath, file);
  if (error) throw error;

  const { data: urlData } = supabase.storage
    .from("comprovantes")
    .getPublicUrl(filePath);

  return urlData.publicUrl;
}
