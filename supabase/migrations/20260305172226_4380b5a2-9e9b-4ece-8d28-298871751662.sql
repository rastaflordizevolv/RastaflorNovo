
-- Fix financiadores RLS: drop RESTRICTIVE and recreate as PERMISSIVE
DROP POLICY IF EXISTS "Acesso tenant Financiadores" ON public.financiadores;
CREATE POLICY "Acesso tenant Financiadores"
ON public.financiadores
FOR ALL
TO authenticated
USING ((empresa_id = get_user_empresa_id()) OR is_admin())
WITH CHECK ((empresa_id = get_user_empresa_id()) OR is_admin());

-- Fix fornecedores RLS: drop RESTRICTIVE and recreate as PERMISSIVE
DROP POLICY IF EXISTS "Acesso tenant Fornecedores" ON public.fornecedores;
CREATE POLICY "Acesso tenant Fornecedores"
ON public.fornecedores
FOR ALL
TO authenticated
USING ((empresa_id = get_user_empresa_id()) OR is_admin())
WITH CHECK ((empresa_id = get_user_empresa_id()) OR is_admin());
