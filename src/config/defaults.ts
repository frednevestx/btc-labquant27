import type { IntegrationStatus, Strategy, AppSettings } from '@/types';

export const INTEGRATIONS: IntegrationStatus[] = [
  {
    id: 'okx',
    name: 'OKX (dados de mercado)',
    description: 'Cotações e candles BTC/USDT — Spot',
    status: 'desconectado',
  },
  {
    id: 'quant-engine',
    name: 'Motor Quant (Python)',
    description: 'Cálculo de sinais, indicadores e backtests',
    status: 'em_desenvolvimento',
  },
  {
    id: 'database',
    name: 'Banco de dados (Supabase)',
    description: 'Persistência de estratégias, sinais e operações',
    status: 'em_desenvolvimento',
  },
];

export const DEFAULT_STRATEGY: Strategy = {
  id: 'crt-tbs',
  name: 'CRT + TBS',
  methodology: 'CRT (Candle Range Theory) + TBS (Trapaça de Topo e Fundo Smith)',
  description:
    'Primeira metodologia em estudo na plataforma. Combina leitura de rompimentos de range (CRT) com a lógica de topo e fundo (TBS). Os critérios abaixo são a estrutura inicial em definição — nenhum parâmetro foi validado por backtest ainda.',
  timeIntervals: ['1H', '4H', '1D'],
  active: false,
  version: 'v0.1',
  criteria: {
    entries: ['Critério em definição'],
    exits: ['Critério em definição'],
    confirmations: ['Critério em definição'],
    riskManagement: ['Critério em definição'],
  },
};

export const DEFAULT_SETTINGS: AppSettings = {
  asset: 'BTC/USDT',
  market: 'Spot',
  intervals: ['1H', '4H', '1D', '1W'],
  simulationCapital: 10000,
  riskPerTrade: 1,
  maxDailyLoss: 3,
  feePercent: 0.1,
  slippagePercent: 0.02,
};
