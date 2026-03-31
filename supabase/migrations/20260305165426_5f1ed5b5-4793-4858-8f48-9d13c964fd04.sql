
-- Financiadores
CREATE TABLE public.financiadores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  nome text NOT NULL,
  representante text,
  cnpj text,
  email text,
  telefone text,
  endereco text,
  valor_investido numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.financiadores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Acesso tenant Financiadores" ON public.financiadores
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((empresa_id = get_user_empresa_id()) OR is_admin());

-- Fornecedores
CREATE TABLE public.fornecedores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  razao_social text NOT NULL,
  nome_fantasia text,
  cnpj text,
  email text,
  telefone text,
  endereco text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.fornecedores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Acesso tenant Fornecedores" ON public.fornecedores
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((empresa_id = get_user_empresa_id()) OR is_admin());

-- Equipe membros
CREATE TABLE public.equipe_membros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  nome text NOT NULL,
  email text,
  telefone text,
  funcao text,
  status text DEFAULT 'Ativo',
  data_admissao date,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.equipe_membros ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Acesso tenant Equipe" ON public.equipe_membros
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((empresa_id = get_user_empresa_id()) OR is_admin());

-- User preferences
CREATE TABLE public.user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  notif_email boolean DEFAULT true,
  notif_tarefas boolean DEFAULT true,
  notif_relatorios boolean DEFAULT false,
  auto_save boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "User manages own preferences" ON public.user_preferences
  AS RESTRICTIVE FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
