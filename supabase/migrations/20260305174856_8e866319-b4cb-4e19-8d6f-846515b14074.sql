
-- Fix RESTRICTIVE RLS policies on all Coleta module tables to PERMISSIVE

-- arvores_matrizes
DROP POLICY IF EXISTS "Acesso tenant Matrizes" ON public.arvores_matrizes;
CREATE POLICY "Acesso tenant Matrizes" ON public.arvores_matrizes
  FOR ALL TO authenticated
  USING ((empresa_id = get_user_empresa_id()) OR is_admin())
  WITH CHECK ((empresa_id = get_user_empresa_id()) OR is_admin());

-- coletas
DROP POLICY IF EXISTS "Acesso tenant Coletas" ON public.coletas;
CREATE POLICY "Acesso tenant Coletas" ON public.coletas
  FOR ALL TO authenticated
  USING ((empresa_id = get_user_empresa_id()) OR is_admin())
  WITH CHECK ((empresa_id = get_user_empresa_id()) OR is_admin());

-- especies
DROP POLICY IF EXISTS "Acesso tenant Especies" ON public.especies;
CREATE POLICY "Acesso tenant Especies" ON public.especies
  FOR ALL TO authenticated
  USING ((empresa_id = get_user_empresa_id()) OR is_admin())
  WITH CHECK ((empresa_id = get_user_empresa_id()) OR is_admin());

-- monitoramentos_matrizes
DROP POLICY IF EXISTS "Acesso tenant Monitoramentos" ON public.monitoramentos_matrizes;
CREATE POLICY "Acesso tenant Monitoramentos" ON public.monitoramentos_matrizes
  FOR ALL TO authenticated
  USING ((empresa_id = get_user_empresa_id()) OR is_admin())
  WITH CHECK ((empresa_id = get_user_empresa_id()) OR is_admin());

-- rotulos_sementes
DROP POLICY IF EXISTS "Acesso tenant Rotulos" ON public.rotulos_sementes;
CREATE POLICY "Acesso tenant Rotulos" ON public.rotulos_sementes
  FOR ALL TO authenticated
  USING ((empresa_id = get_user_empresa_id()) OR is_admin())
  WITH CHECK ((empresa_id = get_user_empresa_id()) OR is_admin());

-- equipe_membros
DROP POLICY IF EXISTS "Acesso tenant Equipe" ON public.equipe_membros;
CREATE POLICY "Acesso tenant Equipe" ON public.equipe_membros
  FOR ALL TO authenticated
  USING ((empresa_id = get_user_empresa_id()) OR is_admin())
  WITH CHECK ((empresa_id = get_user_empresa_id()) OR is_admin());

-- propriedades
DROP POLICY IF EXISTS "Acesso tenant Propriedades" ON public.propriedades;
CREATE POLICY "Acesso tenant Propriedades" ON public.propriedades
  FOR ALL TO authenticated
  USING ((empresa_id = get_user_empresa_id()) OR is_admin())
  WITH CHECK ((empresa_id = get_user_empresa_id()) OR is_admin());
