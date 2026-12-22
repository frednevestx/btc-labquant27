/*
# Tabela de candles BTC/USDT (integração OKX)

## 1. Novas tabelas
- `candles`: candles históricos BTC/USDT Spot coletados da API pública da OKX
  pelo edge function `okx-sync`.
  - `id` (uuid, pk)
  - `time_interval` (texto: 1H | 4H | 1D | 1W)
  - `open_time` (timestamptz, horário de abertura do candle, UTC)
  - `open_price`, `high_price`, `low_price`, `close_price` (numéricos)
  - `volume` (numérico, volume negociado no candle)
  - `unique (time_interval, open_time)` -> impede duplicação de candles
    (idempotência: re-execuções usam upsert).
- `sync_state`: registro da última atualização por fonte/tabela/intervalo.
  - `id` (uuid, pk)
  - `source` (texto: 'okx'), `entity` (texto: 'candles'), `time_interval` (texto)
  - `last_synced_at` (timestamptz), `last_bar_time` (timestamptz, candle mais recente)
  - `rows_synced` (bigint acumulado), `last_error` (texto)
  - `unique (source, entity, time_interval)`

## 2. Segurança
- RLS habilitado em ambas.
- Policies de SELECT somente para o proprietário (is_owner()), coerente com o
  modelo de acesso exclusivo.
- Grants: SELECT para authenticated; CRUD completo para service_role
  (o edge function grava via service_role).
- anon: sem grants e sem policies (bloqueio em duas camadas).

## 3. Notas
- Nenhum dado é inserido nesta migration; a coleta acontece via edge function.
- Índice composto (time_interval, open_time DESC) para leitura do gráfico.
*/

CREATE TABLE IF NOT EXISTS candles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  time_interval text NOT NULL CHECK (time_interval IN ('1H','4H','1D','1W')),
  open_time timestamptz NOT NULL,
  open_price numeric NOT NULL,
  high_price numeric NOT NULL,
  low_price numeric NOT NULL,
  close_price numeric NOT NULL,
  volume numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (time_interval, open_time)
);

CREATE TABLE IF NOT EXISTS sync_state (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL DEFAULT 'okx',
  entity text NOT NULL DEFAULT 'candles',
  time_interval text NOT NULL,
  last_synced_at timestamptz NOT NULL DEFAULT now(),
  last_bar_time timestamptz,
  rows_synced bigint NOT NULL DEFAULT 0,
  last_error text,
  UNIQUE (source, entity, time_interval)
);

CREATE INDEX IF NOT EXISTS idx_candles_interval_time ON candles (time_interval, open_time DESC);

ALTER TABLE candles ENABLE ROW LEVEL SECURITY;
ALTER TABLE sync_state ENABLE ROW LEVEL SECURITY;

-- Policies owner-only
DROP POLICY IF EXISTS "Owner can read candles" ON candles;
CREATE POLICY "Owner can read candles"
ON candles FOR SELECT TO authenticated USING (public.is_owner());

DROP POLICY IF EXISTS "Owner can read sync_state" ON sync_state;
CREATE POLICY "Owner can read sync_state"
ON sync_state FOR SELECT TO authenticated USING (public.is_owner());

-- Grants
GRANT SELECT ON candles TO authenticated;
GRANT SELECT ON sync_state TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON candles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON sync_state TO service_role;
