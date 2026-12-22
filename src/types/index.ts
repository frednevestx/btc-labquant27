export type TimeInterval = '1H' | '4H' | '1D' | '1W';

export type SignalDirection = 'Long' | 'Short';

export type SignalStatus = 'Aprovado' | 'Descartado' | 'Pendente';

export type OperationStatus = 'Aberta' | 'Encerrada' | 'Cancelada';

export interface IntegrationStatus {
  id: string;
  name: string;
  description: string;
  status: 'desconectado' | 'em_desenvolvimento' | 'conectado';
}

export interface StrategyCriterion {
  entries: string[];
  exits: string[];
  confirmations: string[];
  riskManagement: string[];
}

export interface Strategy {
  id: string;
  name: string;
  methodology: string;
  description: string;
  timeIntervals: TimeInterval[];
  active: boolean;
  version: string;
  criteria: StrategyCriterion;
}

export interface StrategyVersion {
  version: string;
  date: string;
  note: string;
  active: boolean;
}

export interface SignalRecord {
  id: string;
  datetime: string;
  interval: TimeInterval;
  strategy: string;
  direction: SignalDirection;
  status: SignalStatus;
  conditions: string[];
  rationale: string;
}

export interface SimulatedOperation {
  id: string;
  openedAt: string;
  strategy: string;
  direction: SignalDirection;
  entry: number | null;
  stop: number | null;
  target: number | null;
  exit: number | null;
  status: OperationStatus;
}

export interface BacktestSummary {
  id: string;
  strategy: string;
  period: string;
  status: 'disponivel' | 'nao_executado';
  trades: number | null;
  winRate: number | null;
  profitFactor: number | null;
  maxDrawdown: number | null;
}

export interface LabExperiment {
  id: string;
  name: string;
  description: string;
  status: 'rascunho' | 'aguardando_motor';
}

export interface AppSettings {
  asset: string;
  market: string;
  intervals: TimeInterval[];
  simulationCapital: number;
  riskPerTrade: number;
  maxDailyLoss: number;
  feePercent: number;
  slippagePercent: number;
}
