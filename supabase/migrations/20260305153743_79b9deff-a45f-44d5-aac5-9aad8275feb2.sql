
-- 1. Create despesas table
CREATE TABLE public.despesas (
  id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),
  empresa_id UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  usuario_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  categoria TEXT NOT NULL,
  valor NUMERIC NOT NULL,
  data_despesa DATE NOT NULL,
  descricao TEXT,
  comprovante_url TEXT,
  status TEXT DEFAULT 'Pendente',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.despesas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Acesso tenant Despesas"
  ON public.despesas FOR ALL
  TO authenticated
  USING ((empresa_id = get_user_empresa_id()) OR is_admin());

-- 2. Storage bucket for receipt images
INSERT INTO storage.buckets (id, name, public) VALUES ('comprovantes', 'comprovantes', true);

CREATE POLICY "Upload comprovantes" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'comprovantes');

CREATE POLICY "Read comprovantes" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'comprovantes');
