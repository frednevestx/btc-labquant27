import type { StrategyVersion, SimulatedOperation, SignalRecord, BacktestSummary, LabExperiment } from '@/types';

// Estruturas de apoio para fase futura: preenchidas pelo motor Python + Supabase.
export const STRATEGY_VERSIONS: StrategyVersion[] = [
  { version: 'v0.1', date: '—', note: 'Estrutura inicial dos critérios CRT + TBS', active: true },
];

export const SIMULATED_OPERATIONS: SimulatedOperation[] = [];

export const SIGNAL_HISTORY: SignalRecord[] = [];

export const BACKTEST_SUMMARIES: BacktestSummary[] = [
  { id: 'crt-tbs-4h', strategy: 'CRT + TBS', period: '—', status: 'nao_executado', trades: null, winRate: null, profitFactor: null, maxDrawdown: null },
];

export const LAB_EXPERIMENTS: LabExperiment[] = [];
