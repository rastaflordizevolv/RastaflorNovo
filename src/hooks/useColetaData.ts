import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEmpresaId } from "@/hooks/useEmpresaId";
import { toast } from "sonner";

// ── Propriedades ──
export function usePropriedades() {
  return useQuery({
    queryKey: ["coleta-propriedades"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("propriedades")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreatePropriedade() {
  const qc = useQueryClient();
  const empresaId = useEmpresaId();
  return useMutation({
    mutationFn: async (p: { nome: string; municipio: string; estado: string; proprietarios?: string; num_areas?: number; areas_associadas?: string; area_total?: number; coordenadas_gps?: string }) => {
      if (!empresaId) throw new Error("Empresa não encontrada");
      const { error } = await supabase.from("propriedades").insert({ ...p, empresa_id: empresaId });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-propriedades"] }); qc.invalidateQueries({ queryKey: ["propriedades"] }); toast.success("Propriedade criada com sucesso!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao criar propriedade"),
  });
}

export function useUpdatePropriedade() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...p }: { id: string; nome?: string; municipio?: string; estado?: string; proprietarios?: string; num_areas?: number; areas_associadas?: string; area_total?: number; coordenadas_gps?: string }) => {
      const { error } = await supabase.from("propriedades").update(p).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-propriedades"] }); qc.invalidateQueries({ queryKey: ["propriedades"] }); toast.success("Propriedade atualizada!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao atualizar propriedade"),
  });
}

export function useDeletePropriedade() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("propriedades").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-propriedades"] }); qc.invalidateQueries({ queryKey: ["propriedades"] }); toast.success("Propriedade excluída!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao excluir propriedade"),
  });
}

// ── Espécies ──
export function useEspecies() {
  return useQuery({
    queryKey: ["coleta-especies"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("especies")
        .select("*")
        .order("nome_popular");
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateEspecie() {
  const qc = useQueryClient();
  const empresaId = useEmpresaId();
  return useMutation({
    mutationFn: async (e: { nome_popular: string; nome_cientifico: string; familia_botanica?: string; genero?: string; bioma_origem?: string; categoria_sucessional?: string; status_conservacao?: string; observacoes?: string; meses_floracao?: string[]; meses_frutificacao?: string[]; inicio_floracao?: string; fim_floracao?: string; inicio_frutificacao?: string; fim_frutificacao?: string }) => {
      if (!empresaId) throw new Error("Empresa não encontrada");
      const { error } = await supabase.from("especies").insert({ ...e, empresa_id: empresaId } as any);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-especies"] }); toast.success("Espécie criada com sucesso!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao criar espécie"),
  });
}

export function useUpdateEspecie() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...e }: { id: string; nome_popular?: string; nome_cientifico?: string; familia_botanica?: string; genero?: string; bioma_origem?: string; categoria_sucessional?: string; status_conservacao?: string; observacoes?: string; status?: string; meses_floracao?: string[]; meses_frutificacao?: string[] }) => {
      const { error } = await supabase.from("especies").update(e).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-especies"] }); toast.success("Espécie atualizada!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao atualizar espécie"),
  });
}

export function useDeleteEspecie() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("especies").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-especies"] }); toast.success("Espécie excluída!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao excluir espécie"),
  });
}

// ── Árvores Matrizes ──
export function useMatrizes() {
  return useQuery({
    queryKey: ["coleta-matrizes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("arvores_matrizes")
        .select("*, especies(nome_popular, nome_cientifico, genero, familia_botanica), propriedades(nome)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateMatriz() {
  const qc = useQueryClient();
  const empresaId = useEmpresaId();
  return useMutation({
    mutationFn: async (m: { num_identificacao: string; data_registro: string; especie_id?: string; propriedade_id?: string; etapa_fenologia?: string; coordenadas_gps?: string; local_texto?: string }) => {
      if (!empresaId) throw new Error("Empresa não encontrada");
      const { error } = await supabase.from("arvores_matrizes").insert({ ...m, empresa_id: empresaId });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-matrizes"] }); toast.success("Matriz criada com sucesso!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao criar matriz"),
  });
}

export function useUpdateMatriz() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...m }: { id: string; num_identificacao?: string; data_registro?: string; especie_id?: string; propriedade_id?: string; etapa_fenologia?: string; coordenadas_gps?: string; local_texto?: string }) => {
      const { error } = await supabase.from("arvores_matrizes").update(m).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-matrizes"] }); toast.success("Matriz atualizada!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao atualizar matriz"),
  });
}

export function useDeleteMatriz() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("arvores_matrizes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-matrizes"] }); toast.success("Matriz excluída!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao excluir matriz"),
  });
}

// ── Coletas ──
export function useColetas() {
  return useQuery({
    queryKey: ["coleta-coletas"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("coletas")
        .select("*, especies(nome_popular, nome_cientifico), arvores_matrizes(num_identificacao), propriedades(nome), coletor:users!coletas_coletor_id_fkey(nome)")
        .order("data_coleta", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateColeta() {
  const qc = useQueryClient();
  const empresaId = useEmpresaId();
  return useMutation({
    mutationFn: async (c: { data_coleta: string; peso_kg: number; especie_id?: string; matriz_id?: string; propriedade_id?: string; coletor_id?: string; tipo_coleta?: string; status?: string }) => {
      if (!empresaId) throw new Error("Empresa não encontrada");
      const { error } = await supabase.from("coletas").insert({ ...c, empresa_id: empresaId });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-coletas"] }); toast.success("Coleta registrada com sucesso!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao registrar coleta"),
  });
}

export function useUpdateColeta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...c }: { id: string; data_coleta?: string; peso_kg?: number; especie_id?: string; matriz_id?: string; propriedade_id?: string; coletor_id?: string; tipo_coleta?: string; status?: string }) => {
      const { error } = await supabase.from("coletas").update(c).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-coletas"] }); toast.success("Coleta atualizada!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao atualizar coleta"),
  });
}

export function useDeleteColeta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("coletas").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-coletas"] }); toast.success("Coleta excluída!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao excluir coleta"),
  });
}

// ── Monitoramentos ──
export function useMonitoramentos() {
  return useQuery({
    queryKey: ["coleta-monitoramentos"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("monitoramentos_matrizes")
        .select("*, arvores_matrizes(num_identificacao, propriedades(nome)), responsavel:users!monitoramentos_matrizes_responsavel_id_fkey(nome)")
        .order("data_monitoramento", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateMonitoramento() {
  const qc = useQueryClient();
  const empresaId = useEmpresaId();
  return useMutation({
    mutationFn: async (m: { matriz_id: string; data_monitoramento: string; responsavel_id?: string; estagios?: string[]; observacoes?: string }) => {
      if (!empresaId) throw new Error("Empresa não encontrada");
      const { error } = await supabase.from("monitoramentos_matrizes").insert({ ...m, empresa_id: empresaId });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-monitoramentos"] }); toast.success("Monitoramento registrado!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao registrar monitoramento"),
  });
}

export function useDeleteMonitoramento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("monitoramentos_matrizes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-monitoramentos"] }); toast.success("Monitoramento excluído!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao excluir monitoramento"),
  });
}

// ── Rótulos ──
export function useRotulos() {
  return useQuery({
    queryKey: ["coleta-rotulos"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("rotulos_sementes")
        .select("*, coletas(data_coleta, especies(nome_popular, nome_cientifico))")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateRotulo() {
  const qc = useQueryClient();
  const empresaId = useEmpresaId();
  return useMutation({
    mutationFn: async (r: { lote_sementes: string; coleta_id?: string; porcentagem_germinacao?: number; peso_embalagem_kg?: number; validade_germinacao?: string; renasem?: string; municipio_coleta?: string; cnpj_produtor?: string; destino?: string; nome_comprador?: string }) => {
      if (!empresaId) throw new Error("Empresa não encontrada");
      const { error } = await supabase.from("rotulos_sementes").insert({ ...r, empresa_id: empresaId });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-rotulos"] }); toast.success("Rótulo criado com sucesso!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao criar rótulo"),
  });
}

export function useUpdateRotulo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...r }: { id: string; lote_sementes?: string; coleta_id?: string; porcentagem_germinacao?: number; peso_embalagem_kg?: number; validade_germinacao?: string; renasem?: string; municipio_coleta?: string; cnpj_produtor?: string; destino?: string; nome_comprador?: string }) => {
      const { error } = await supabase.from("rotulos_sementes").update(r).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-rotulos"] }); toast.success("Rótulo atualizado!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao atualizar rótulo"),
  });
}

export function useDeleteRotulo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("rotulos_sementes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-rotulos"] }); toast.success("Rótulo excluído!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao excluir rótulo"),
  });
}

// ── Equipe ──
export function useEquipeMembros() {
  return useQuery({
    queryKey: ["coleta-equipe"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("equipe_membros")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateEquipeMembro() {
  const qc = useQueryClient();
  const empresaId = useEmpresaId();
  return useMutation({
    mutationFn: async (m: { nome: string; email?: string; telefone?: string; funcao?: string; status?: string; data_admissao?: string }) => {
      if (!empresaId) throw new Error("Empresa não encontrada");
      const { error } = await supabase.from("equipe_membros").insert({ ...m, empresa_id: empresaId });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-equipe"] }); toast.success("Membro adicionado com sucesso!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao adicionar membro"),
  });
}

export function useUpdateEquipeMembro() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...m }: { id: string; nome?: string; email?: string; telefone?: string; funcao?: string; status?: string; data_admissao?: string }) => {
      const { error } = await supabase.from("equipe_membros").update(m).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-equipe"] }); toast.success("Membro atualizado!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao atualizar membro"),
  });
}

export function useDeleteEquipeMembro() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("equipe_membros").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["coleta-equipe"] }); toast.success("Membro removido!"); },
    onError: (e: any) => toast.error(e.message || "Erro ao remover membro"),
  });
}

// ── Dashboard Stats ──
export function useColetaDashboardStats() {
  return useQuery({
    queryKey: ["coleta-dashboard-stats"],
    queryFn: async () => {
      const [matrizesRes, especiesRes, coletasRes] = await Promise.all([
        supabase.from("arvores_matrizes").select("id", { count: "exact", head: true }),
        supabase.from("especies").select("id", { count: "exact", head: true }),
        supabase.from("coletas").select("id, peso_kg, data_coleta"),
      ]);

      const totalMatrizes = matrizesRes.count || 0;
      const totalEspecies = especiesRes.count || 0;
      const coletas = coletasRes.data || [];
      const totalColetas = coletas.length;

      const now = new Date();
      const mesAtual = now.getMonth();
      const anoAtual = now.getFullYear();

      const coletasMes = coletas.filter((c) => {
        const d = new Date(c.data_coleta);
        return d.getMonth() === mesAtual && d.getFullYear() === anoAtual;
      });

      const pesoTotal = coletas.reduce((acc, c) => acc + Number(c.peso_kg || 0), 0);
      const pesoMes = coletasMes.reduce((acc, c) => acc + Number(c.peso_kg || 0), 0);

      return {
        totalMatrizes,
        totalEspecies,
        totalColetas,
        coletasMes: coletasMes.length,
        pesoTotal: pesoTotal.toFixed(1),
        pesoMes: pesoMes.toFixed(1),
      };
    },
  });
}
