/*
# Restringir acesso RLS à conta proprietária (uso exclusivamente pessoal)

## 1. O que esta migration faz
Substitui as policies genéricas "Authenticated can ..." (que liberavam toda
pessoa autenticada) por policies que verificam, via função auxiliar
`is_owner()`, se o usuário autenticado é o proprietário do laboratório
(e-mail `dono@btcquantlab.app`, marcado com app_metadata.role = 'owner').

A verificação usa `auth.jwt() -> 'app_metadata'` (não editável pelo usuário),
e não `user_metadata` (editável). Um segundo usuário autenticado qualquer
continua autenticado, mas deixa de ver qualquer linha das 6 tabelas.

## 2. Alterações
- Cria `public.is_owner()` (SECURITY DEFINER, search_path fixo, revoga EXECUTE
  de PUBLIC/anon) retornando true somente para o proprietário.
- Recria TODAS as policies das 6 tabelas com `TO authenticated` + predicado
  `is_owner()`. Nenhuma policy para `anon` (acesso anônimo permanece bloqueado
  em duas camadas: sem grants e sem policies).
- Mantém exatamente os mesmos verbos por tabela da Fase 2:
  * strategies: SELECT/INSERT/UPDATE/DELETE
  * strategy_versions: SELECT/INSERT/UPDATE/DELETE
  * app_settings: SELECT/INSERT/UPDATE (sem DELETE)
  * signals: SELECT/UPDATE (sem INSERT/DELETE no frontend)
  * simulated_operations: SELECT/INSERT/UPDATE/DELETE
  * backtests: SELECT
- Não altera tabelas, colunas, dados nem grants.

## 3. Segurança
- Usuários autenticados não-proprietários: zero linhas em todas as tabelas.
- Anônimos: bloqueados (sem grant, sem policy).
- Sem exposição de chaves administrativas no frontend.
*/

-- ----------------------------------------------------------------
-- Função auxiliar de verificação do proprietário
-- ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT coalesce(auth.uid() IS NOT NULL
    AND auth.jwt() -> 'app_metadata' ->> 'role' = 'owner', false);
$$;

REVOKE EXECUTE ON FUNCTION public.is_owner() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_owner() TO authenticated, service_role;

-- ----------------------------------------------------------------
-- strategies
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated can read strategies" ON strategies;
DROP POLICY IF EXISTS "Authenticated can insert strategies" ON strategies;
DROP POLICY IF EXISTS "Authenticated can update strategies" ON strategies;
DROP POLICY IF EXISTS "Authenticated can delete strategies" ON strategies;

CREATE POLICY "Owner can read strategies"
ON strategies FOR SELECT TO authenticated USING (public.is_owner());
CREATE POLICY "Owner can insert strategies"
ON strategies FOR INSERT TO authenticated WITH CHECK (public.is_owner());
CREATE POLICY "Owner can update strategies"
ON strategies FOR UPDATE TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());
CREATE POLICY "Owner can delete strategies"
ON strategies FOR DELETE TO authenticated USING (public.is_owner());

-- ----------------------------------------------------------------
-- strategy_versions
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated can read strategy_versions" ON strategy_versions;
DROP POLICY IF EXISTS "Authenticated can insert strategy_versions" ON strategy_versions;
DROP POLICY IF EXISTS "Authenticated can update strategy_versions" ON strategy_versions;
DROP POLICY IF EXISTS "Authenticated can delete strategy_versions" ON strategy_versions;

CREATE POLICY "Owner can read strategy_versions"
ON strategy_versions FOR SELECT TO authenticated USING (public.is_owner());
CREATE POLICY "Owner can insert strategy_versions"
ON strategy_versions FOR INSERT TO authenticated WITH CHECK (public.is_owner());
CREATE POLICY "Owner can update strategy_versions"
ON strategy_versions FOR UPDATE TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());
CREATE POLICY "Owner can delete strategy_versions"
ON strategy_versions FOR DELETE TO authenticated USING (public.is_owner());

-- ----------------------------------------------------------------
-- app_settings
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated can read app_settings" ON app_settings;
DROP POLICY IF EXISTS "Authenticated can insert app_settings" ON app_settings;
DROP POLICY IF EXISTS "Authenticated can update app_settings" ON app_settings;

CREATE POLICY "Owner can read app_settings"
ON app_settings FOR SELECT TO authenticated USING (public.is_owner());
CREATE POLICY "Owner can insert app_settings"
ON app_settings FOR INSERT TO authenticated WITH CHECK (public.is_owner());
CREATE POLICY "Owner can update app_settings"
ON app_settings FOR UPDATE TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());

-- ----------------------------------------------------------------
-- signals
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated can read signals" ON signals;
DROP POLICY IF EXISTS "Authenticated can update signals" ON signals;

CREATE POLICY "Owner can read signals"
ON signals FOR SELECT TO authenticated USING (public.is_owner());
CREATE POLICY "Owner can update signals"
ON signals FOR UPDATE TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());

-- ----------------------------------------------------------------
-- simulated_operations
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated can read simulated_operations" ON simulated_operations;
DROP POLICY IF EXISTS "Authenticated can insert simulated_operations" ON simulated_operations;
DROP POLICY IF EXISTS "Authenticated can update simulated_operations" ON simulated_operations;
DROP POLICY IF EXISTS "Authenticated can delete simulated_operations" ON simulated_operations;

CREATE POLICY "Owner can read simulated_operations"
ON simulated_operations FOR SELECT TO authenticated USING (public.is_owner());
CREATE POLICY "Owner can insert simulated_operations"
ON simulated_operations FOR INSERT TO authenticated WITH CHECK (public.is_owner());
CREATE POLICY "Owner can update simulated_operations"
ON simulated_operations FOR UPDATE TO authenticated USING (public.is_owner()) WITH CHECK (public.is_owner());
CREATE POLICY "Owner can delete simulated_operations"
ON simulated_operations FOR DELETE TO authenticated USING (public.is_owner());

-- ----------------------------------------------------------------
-- backtests
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated can read backtests" ON backtests;
CREATE POLICY "Owner can read backtests"
ON backtests FOR SELECT TO authenticated USING (public.is_owner());
