/*
# BTC Quant Lab — estrutura inicial do banco de dados (Fase 2)

## 1. Novas tabelas
- `strategies`: estratégias quantitativas cadastradas (ex.: CRT + TBS).
  - `id` (uuid, pk), `name` (texto único), `methodology`, `description`,
    `time_intervals` (lista de temporalidades: 1H, 4H, 1D, 1W), `active` (booleano),
    `current_version` (texto), `criteria` (jsonb com entrada/saída/confirmação/risco),
    `created_at`, `updated_at`.
- `strategy_versions`: histórico de versões de cada estratégia.
  - `id` (uuid, pk), `strategy_id` (fk -> strategies, ON DELETE CASCADE),
    `version` (texto), `note`, `active` (booleano), `created_at`.
    Unicidade por (strategy_id, version).
- `app_settings`: configuração única do laboratório (uma linha, controlada por flag).
  - `id` (uuid, pk), `is_active` (booleano único, garante linha única),
    `asset`, `market`, `intervals` (jsonb), `simulation_capital` (numérico),
    `risk_per_trade`, `max_daily_loss`, `fee_percent`, `slippage_percent`
    (todos numéricos), `created_at`, `updated_at`.
- `signals`: sinais gerados pelo motor Python (histórico completo).
  - `id` (uuid, pk), `strategy_id` (fk), `signal_time` (timestamptz),
    `time_interval` (texto), `direction` ('Long' | 'Short'),
    `status` ('Aprovado' | 'Descartado' | 'Pendente'),
    `conditions` (jsonb, lista de condições identificadas),
    `rationale` (texto, justificativa), `engine_run_id` (texto, rastreabilidade),
    `created_at`.
- `simulated_operations`: operações simuladas (nenhuma ordem real).
  - `id` (uuid, pk), `signal_id` (fk -> signals, nullable, ON DELETE SET NULL),
    `strategy_id` (fk), `direction`, `status` ('Aberta' | 'Encerrada' | 'Cancelada'),
    `entry_price`, `stop_price`, `target_price`, `exit_price` (numéricos, nullable),
    `quantity` (numérico, nullable), `opened_at`, `closed_at` (timestamptz, nullable),
    `result_pnl` (numérico, nullable), `engine_run_id` (texto), `created_at`.
- `backtests`: execuções de backtesting feitas pelo motor Python.
  - `id` (uuid, pk), `strategy_id` (fk), `time_interval` (texto),
    `period_start`, `period_end` (date), `status` ('nao_executado' | 'executando' | 'concluido' | 'erro'),
    `trades_count` (int), `win_rate`, `profit_factor`, `max_drawdown`,
    `total_pnl`, `parameters` (jsonb), `error_message` (texto, nullable),
    `created_at`, `completed_at` (timestamptz, nullable).

## 2. Segurança
- RLS habilitado em TODAS as tabelas.
- Nenhuma política para `anon`: o acesso anônimo fica bloqueado por padrão
  (deny-all) — sem leitura pública e sem escrita anônima.
- Policies de CRUD completas (SELECT/INSERT/UPDATE/DELETE) para `authenticated`,
  escopo do laboratório (dados compartilhados entre usuários autenticados do projeto).
- `service_role` recebe grants (o futuro motor Python usará essa credencial
  exclusivamente no servidor; service_role bypassa RLS, mas não bypassa grants).
- GRANT explícitos de SELECT/INSERT/UPDATE/DELETE para `authenticated` em todas
  as tabelas, e para `service_role`.

## 3. Notas
- IDs são UUID gerados no banco (`gen_random_uuid()`).
- Timestamps usam `timestamptz`.
- `updated_at` mantido por trigger simples em `strategies` e `app_settings`.
- Sem dados fictícios: nenhuma linha é inserida nesta migration.
- Enumerações implementadas com CHECK constraints (evita CREATE TYPE rígido
  e facilita evolução).
*/

-- ============================================================
-- Tabelas
-- ============================================================

CREATE TABLE IF NOT EXISTS strategies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  methodology text,
  description text,
  time_intervals jsonb NOT NULL DEFAULT '[]'::jsonb,
  active boolean NOT NULL DEFAULT false,
  current_version text,
  criteria jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS strategy_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  strategy_id uuid NOT NULL REFERENCES strategies(id) ON DELETE CASCADE,
  version text NOT NULL,
  note text,
  active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (strategy_id, version)
);

CREATE TABLE IF NOT EXISTS app_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  is_active boolean NOT NULL DEFAULT true UNIQUE,
  asset text NOT NULL DEFAULT 'BTC/USDT',
  market text NOT NULL DEFAULT 'Spot',
  intervals jsonb NOT NULL DEFAULT '[]'::jsonb,
  simulation_capital numeric NOT NULL DEFAULT 10000,
  risk_per_trade numeric NOT NULL DEFAULT 1,
  max_daily_loss numeric NOT NULL DEFAULT 3,
  fee_percent numeric NOT NULL DEFAULT 0.1,
  slippage_percent numeric NOT NULL DEFAULT 0.02,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT app_settings_single_row CHECK (is_active)
);

CREATE TABLE IF NOT EXISTS signals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  strategy_id uuid NOT NULL REFERENCES strategies(id) ON DELETE CASCADE,
  signal_time timestamptz NOT NULL,
  time_interval text NOT NULL CHECK (time_interval IN ('1H','4H','1D','1W')),
  direction text NOT NULL CHECK (direction IN ('Long','Short')),
  status text NOT NULL DEFAULT 'Pendente' CHECK (status IN ('Aprovado','Descartado','Pendente')),
  conditions jsonb NOT NULL DEFAULT '[]'::jsonb,
  rationale text,
  engine_run_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS simulated_operations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  signal_id uuid REFERENCES signals(id) ON DELETE SET NULL,
  strategy_id uuid NOT NULL REFERENCES strategies(id) ON DELETE CASCADE,
  direction text NOT NULL CHECK (direction IN ('Long','Short')),
  status text NOT NULL DEFAULT 'Aberta' CHECK (status IN ('Aberta','Encerrada','Cancelada')),
  entry_price numeric,
  stop_price numeric,
  target_price numeric,
  exit_price numeric,
  quantity numeric,
  opened_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz,
  result_pnl numeric,
  engine_run_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS backtests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  strategy_id uuid NOT NULL REFERENCES strategies(id) ON DELETE CASCADE,
  time_interval text NOT NULL CHECK (time_interval IN ('1H','4H','1D','1W')),
  period_start date,
  period_end date,
  status text NOT NULL DEFAULT 'nao_executado' CHECK (status IN ('nao_executado','executando','concluido','erro')),
  trades_count integer,
  win_rate numeric,
  profit_factor numeric,
  max_drawdown numeric,
  total_pnl numeric,
  parameters jsonb NOT NULL DEFAULT '{}'::jsonb,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

-- ============================================================
-- Índices
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_signals_time ON signals (signal_time DESC);
CREATE INDEX IF NOT EXISTS idx_signals_strategy ON signals (strategy_id);
CREATE INDEX IF NOT EXISTS idx_signals_status_time ON signals (status, signal_time DESC);
CREATE INDEX IF NOT EXISTS idx_operations_status ON simulated_operations (status);
CREATE INDEX IF NOT EXISTS idx_operations_opened ON simulated_operations (opened_at DESC);
CREATE INDEX IF NOT EXISTS idx_operations_strategy ON simulated_operations (strategy_id);
CREATE INDEX IF NOT EXISTS idx_backtests_strategy ON backtests (strategy_id);
CREATE INDEX IF NOT EXISTS idx_backtests_status ON backtests (status);
CREATE INDEX IF NOT EXISTS idx_strategy_versions_strategy ON strategy_versions (strategy_id);

-- ============================================================
-- Trigger updated_at
-- ============================================================

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_strategies_updated_at ON strategies;
CREATE TRIGGER trg_strategies_updated_at
  BEFORE UPDATE ON strategies
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_app_settings_updated_at ON app_settings;
CREATE TRIGGER trg_app_settings_updated_at
  BEFORE UPDATE ON app_settings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- RLS
-- ============================================================

ALTER TABLE strategies ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulated_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE backtests ENABLE ROW LEVEL SECURITY;

-- Nenhuma política para anon: acesso anônimo fica deny-all por padrão.

-- strategies
DROP POLICY IF EXISTS "Authenticated can read strategies" ON strategies;
CREATE POLICY "Authenticated can read strategies"
ON strategies FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated can insert strategies" ON strategies;
CREATE POLICY "Authenticated can insert strategies"
ON strategies FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated can update strategies" ON strategies;
CREATE POLICY "Authenticated can update strategies"
ON strategies FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated can delete strategies" ON strategies;
CREATE POLICY "Authenticated can delete strategies"
ON strategies FOR DELETE TO authenticated USING (true);

-- strategy_versions
DROP POLICY IF EXISTS "Authenticated can read strategy_versions" ON strategy_versions;
CREATE POLICY "Authenticated can read strategy_versions"
ON strategy_versions FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated can insert strategy_versions" ON strategy_versions;
CREATE POLICY "Authenticated can insert strategy_versions"
ON strategy_versions FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated can update strategy_versions" ON strategy_versions;
CREATE POLICY "Authenticated can update strategy_versions"
ON strategy_versions FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated can delete strategy_versions" ON strategy_versions;
CREATE POLICY "Authenticated can delete strategy_versions"
ON strategy_versions FOR DELETE TO authenticated USING (true);

-- app_settings
DROP POLICY IF EXISTS "Authenticated can read app_settings" ON app_settings;
CREATE POLICY "Authenticated can read app_settings"
ON app_settings FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated can insert app_settings" ON app_settings;
CREATE POLICY "Authenticated can insert app_settings"
ON app_settings FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated can update app_settings" ON app_settings;
CREATE POLICY "Authenticated can update app_settings"
ON app_settings FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- app_settings é configuração do laboratório: sem DELETE por usuário.

-- signals
DROP POLICY IF EXISTS "Authenticated can read signals" ON signals;
CREATE POLICY "Authenticated can read signals"
ON signals FOR SELECT TO authenticated USING (true);

-- Sinais são gravados apenas pelo motor Python (service_role, bypassa RLS).
-- O frontend autenticado pode atualizar status, mas não inserir nem apagar.

DROP POLICY IF EXISTS "Authenticated can update signals" ON signals;
CREATE POLICY "Authenticated can update signals"
ON signals FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- simulated_operations
DROP POLICY IF EXISTS "Authenticated can read simulated_operations" ON simulated_operations;
CREATE POLICY "Authenticated can read simulated_operations"
ON simulated_operations FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated can insert simulated_operations" ON simulated_operations;
CREATE POLICY "Authenticated can insert simulated_operations"
ON simulated_operations FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated can update simulated_operations" ON simulated_operations;
CREATE POLICY "Authenticated can update simulated_operations"
ON simulated_operations FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated can delete simulated_operations" ON simulated_operations;
CREATE POLICY "Authenticated can delete simulated_operations"
ON simulated_operations FOR DELETE TO authenticated USING (true);

-- backtests
DROP POLICY IF EXISTS "Authenticated can read backtests" ON backtests;
CREATE POLICY "Authenticated can read backtests"
ON backtests FOR SELECT TO authenticated USING (true);

-- Backtests são criados/executados apenas pelo motor Python (service_role).

-- ============================================================
-- Grants
-- ============================================================

GRANT SELECT, INSERT, UPDATE, DELETE ON strategies TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON strategy_versions TO authenticated;
GRANT SELECT, INSERT, UPDATE ON app_settings TO authenticated;
GRANT SELECT, UPDATE ON signals TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON simulated_operations TO authenticated;
GRANT SELECT ON backtests TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON strategies TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON strategy_versions TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON app_settings TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON signals TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON simulated_operations TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON backtests TO service_role;
