-- contratos_projeto
CREATE TABLE public.contratos_projeto (
  id uuid PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  projeto_id uuid NOT NULL REFERENCES public.projetos_restauracao(id) ON DELETE CASCADE,
  nome text NOT NULL,
  criado_por text,
  data date,
  arquivo_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.contratos_projeto ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Acesso tenant Contratos" ON public.contratos_projeto
  FOR ALL TO authenticated
  USING ((empresa_id = get_user_empresa_id()) OR is_admin())
  WITH CHECK ((empresa_id = get_user_empresa_id()) OR is_admin());

-- notas_fiscais_projeto
CREATE TABLE public.notas_fiscais_projeto (
  id uuid PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  empresa_id uuid NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  projeto_id uuid NOT NULL REFERENCES public.projetos_restauracao(id) ON DELETE CASCADE,
  numero text NOT NULL,
  categoria text,
  fornecedor text,
  financiador text,
  data date,
  total numeric DEFAULT 0,
  observacoes text,
  arquivo_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.notas_fiscais_projeto ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Acesso tenant Notas Fiscais" ON public.notas_fiscais_projeto
  FOR ALL TO authenticated
  USING ((empresa_id = get_user_empresa_id()) OR is_admin())
  WITH CHECK ((empresa_id = get_user_empresa_id()) OR is_admin());