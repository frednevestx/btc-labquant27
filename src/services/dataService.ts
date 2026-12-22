import type {
  AppSettings,
  BacktestSummary,
  SimulatedOperation,
  SignalRecord,
  Strategy,
  StrategyVersion,
  SignalStatus,
  TimeInterval,
} from '@/types';
import { supabase } from '@/services/supabase';

export interface ServiceResult<T> {
  data: T | null;
  error: string | null;
}

// ------------------------------------------------------------------
// Mapeamento banco <-> modelos da aplicação (snake_case <-> camelCase)
// ------------------------------------------------------------------

interface StrategyRow {
  id: string;
  name: string;
  methodology: string | null;
  description: string | null;
  time_intervals: string[];
  active: boolean;
  current_version: string | null;
  criteria: {
    entries?: string[];
    exits?: string[];
    confirmations?: string[];
    riskManagement?: string[];
  } | null;
  created_at: string;
  updated_at: string;
}

interface StrategyVersionRow {
  id: string;
  strategy_id: string;
  version: string;
  note: string | null;
  active: boolean;
  created_at: string;
}

interface AppSettingsRow {
  id: string;
  asset: string;
  market: string;
  intervals: string[];
  simulation_capital: string;
  risk_per_trade: string;
  max_daily_loss: string;
  fee_percent: string;
  slippage_percent: string;
}

interface SignalRow {
  id: string;
  strategy_id: string;
  signal_time: string;
  time_interval: string;
  direction: 'Long' | 'Short';
  status: 'Aprovado' | 'Descartado' | 'Pendente';
  conditions: string[];
  rationale: string | null;
}

interface OperationRow {
  id: string;
  signal_id: string | null;
  strategy_id: string;
  direction: 'Long' | 'Short';
  status: 'Aberta' | 'Encerrada' | 'Cancelada';
  entry_price: string | null;
  stop_price: string | null;
  target_price: string | null;
  exit_price: string | null;
  quantity: string | null;
  opened_at: string;
  closed_at: string | null;
  result_pnl: string | null;
}

interface BacktestRow {
  id: string;
  strategy_id: string;
  time_interval: string;
  period_start: string | null;
  period_end: string | null;
  status: 'nao_executado' | 'executando' | 'concluido' | 'erro';
  trades_count: number | null;
  win_rate: string | null;
  profit_factor: string | null;
  max_drawdown: string | null;
  total_pnl: string | null;
  error_message: string | null;
}

const num = (v: string | null): number | null => (v === null ? null : Number(v));

const fmtDateTime = (iso: string): string =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

const mapStrategy = (row: StrategyRow): Strategy => ({
  id: row.id,
  name: row.name,
  methodology: row.methodology ?? '',
  description: row.description ?? '',
  timeIntervals: (row.time_intervals ?? []) as TimeInterval[],
  active: row.active,
  version: row.current_version ?? '—',
  criteria: {
    entries: row.criteria?.entries ?? [],
    exits: row.criteria?.exits ?? [],
    confirmations: row.criteria?.confirmations ?? [],
    riskManagement: row.criteria?.riskManagement ?? [],
  },
});

const mapStrategyVersion = (row: StrategyVersionRow): StrategyVersion => ({
  version: row.version,
  date: fmtDateTime(row.created_at),
  note: row.note ?? '',
  active: row.active,
});

const mapSettings = (row: AppSettingsRow): AppSettings => ({
  asset: row.asset,
  market: row.market,
  intervals: (row.intervals ?? []) as TimeInterval[],
  simulationCapital: Number(row.simulation_capital),
  riskPerTrade: Number(row.risk_per_trade),
  maxDailyLoss: Number(row.max_daily_loss),
  feePercent: Number(row.fee_percent),
  slippagePercent: Number(row.slippage_percent),
});

const mapSignal = (row: SignalRow, strategyName: string): SignalRecord => ({
  id: row.id,
  datetime: fmtDateTime(row.signal_time),
  interval: row.time_interval as TimeInterval,
  strategy: strategyName,
  direction: row.direction,
  status: row.status,
  conditions: row.conditions ?? [],
  rationale: row.rationale ?? '',
});

const mapOperation = (row: OperationRow, strategyName: string): SimulatedOperation => ({
  id: row.id,
  openedAt: fmtDateTime(row.opened_at),
  strategy: strategyName,
  direction: row.direction,
  entry: num(row.entry_price),
  stop: num(row.stop_price),
  target: num(row.target_price),
  exit: num(row.exit_price),
  status: row.status,
});

const mapBacktest = (row: BacktestRow, strategyName: string): BacktestSummary => ({
  id: row.id,
  strategy: strategyName,
  period:
    row.period_start && row.period_end ? `${row.period_start} → ${row.period_end}` : '—',
  status:
    row.status === 'concluido'
      ? 'disponivel'
      : ('nao_executado' as const),
  trades: row.trades_count,
  winRate: num(row.win_rate),
  profitFactor: num(row.profit_factor),
  maxDrawdown: num(row.max_drawdown),
});

const errorMessage = (error: { message: string } | null): string | null =>
  error ? `Erro ao acessar o banco de dados: ${error.message}` : null;

// ------------------------------------------------------------------
// Serviços
// ------------------------------------------------------------------

export async function fetchStrategies(): Promise<ServiceResult<Strategy[]>> {
  const { data, error } = await supabase.from('strategies').select('*').order('name');
  if (error) return { data: null, error: errorMessage(error) };
  return { data: (data as StrategyRow[]).map(mapStrategy), error: null };
}

export async function fetchStrategyVersions(strategyId: string): Promise<ServiceResult<StrategyVersion[]>> {
  const { data, error } = await supabase
    .from('strategy_versions')
    .select('*')
    .eq('strategy_id', strategyId)
    .order('created_at', { ascending: false });
  if (error) return { data: null, error: errorMessage(error) };
  return { data: (data as StrategyVersionRow[]).map(mapStrategyVersion), error: null };
}

export async function fetchAppSettings(): Promise<ServiceResult<AppSettings | null>> {
  const { data, error } = await supabase.from('app_settings').select('*').limit(1).maybeSingle();
  if (error) return { data: null, error: errorMessage(error) };
  return { data: data ? mapSettings(data as AppSettingsRow) : null, error: null };
}

export async function saveAppSettings(settings: AppSettings): Promise<ServiceResult<AppSettings | null>> {
  const payload = {
    is_active: true,
    asset: settings.asset,
    market: settings.market,
    intervals: settings.intervals,
    simulation_capital: settings.simulationCapital,
    risk_per_trade: settings.riskPerTrade,
    max_daily_loss: settings.maxDailyLoss,
    fee_percent: settings.feePercent,
    slippage_percent: settings.slippagePercent,
  };
  const { data, error } = await supabase
    .from('app_settings')
    .upsert(payload, { onConflict: 'is_active' })
    .select('*')
    .maybeSingle();
  if (error) return { data: null, error: errorMessage(error) };
  return { data: data ? mapSettings(data as AppSettingsRow) : null, error: null };
}

export async function fetchSignals(limit = 100): Promise<ServiceResult<SignalRecord[]>> {
  const { data, error } = await supabase
    .from('signals')
    .select('*, strategies(name)')
    .order('signal_time', { ascending: false })
    .limit(limit);
  if (error) return { data: null, error: errorMessage(error) };
  const rows = data as (SignalRow & { strategies: { name: string } | null })[];
  return {
    data: rows.map((r) => mapSignal(r, r.strategies?.name ?? '—')),
    error: null,
  };
}

export async function updateSignalStatus(id: string, status: SignalStatus): Promise<ServiceResult<null>> {
  const { error } = await supabase.from('signals').update({ status }).eq('id', id);
  return { data: null, error: errorMessage(error) };
}

export async function fetchOperations(limit = 100): Promise<ServiceResult<SimulatedOperation[]>> {
  const { data, error } = await supabase
    .from('simulated_operations')
    .select('*, strategies(name)')
    .order('opened_at', { ascending: false })
    .limit(limit);
  if (error) return { data: null, error: errorMessage(error) };
  const rows = data as (OperationRow & { strategies: { name: string } | null })[];
  return {
    data: rows.map((r) => mapOperation(r, r.strategies?.name ?? '—')),
    error: null,
  };
}

export async function fetchBacktests(): Promise<ServiceResult<BacktestSummary[]>> {
  const { data, error } = await supabase
    .from('backtests')
    .select('*, strategies(name)')
    .order('created_at', { ascending: false });
  if (error) return { data: null, error: errorMessage(error) };
  const rows = data as (BacktestRow & { strategies: { name: string } | null })[];
  return {
    data: rows.map((r) => mapBacktest(r, r.strategies?.name ?? '—')),
    error: null,
  };
}
