import { useEffect, useState } from 'react';
import type { TimeInterval } from '@/types';
import type { Candle } from '@/services/candlesService';

// Leitura direta da API pública da OKX (sem chave).
const OKX = 'https://www.okx.com/api/v5/market';
export const REFRESH_MS = 60_000;

export interface LiveCandle extends Candle {
  closed: boolean;
}

async function okx<T>(path: string): Promise<T[]> {
  const res = await fetch(`${OKX}/${path}`, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`OKX HTTP ${res.status}`);
  const body = await res.json();
  if (body.code !== '0') throw new Error(`OKX: ${body.msg}`);
  return body.data as T[];
}

export async function fetchLive(interval: TimeInterval): Promise<LiveCandle[]> {
  const rows = await okx<string[]>(`candles?instId=BTC-USDT&bar=${interval}&limit=300`);
  return rows
    .map((r) => ({ openTime: +r[0], open: +r[1], high: +r[2], low: +r[3], close: +r[4], volume: +r[5], closed: r[8] === '1' }))
    .reverse();
}

export async function fetchTicker() {
  const [t] = await okx<{ last: string; open24h: string }>('ticker?instId=BTC-USDT');
  return { price: +t.last, change24h: (+t.last / +t.open24h - 1) * 100 };
}

export function ema(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const out: number[] = [];
  values.forEach((v, i) => out.push(i === 0 ? v : v * k + out[i - 1] * (1 - k)));
  return out;
}

export type Trend = 'alta' | 'baixa' | 'aguardar';

// Usa só candles fechados: preço x EMA e inclinação da EMA.
export function trendOf(candles: LiveCandle[], period: number): Trend {
  const closes = candles.filter((c) => c.closed).map((c) => c.close);
  if (closes.length < period * 2) return 'aguardar';
  const line = ema(closes, period);
  const n = closes.length - 1;
  if (closes[n] > line[n] && line[n] > line[n - 1]) return 'alta';
  if (closes[n] < line[n] && line[n] < line[n - 1]) return 'baixa';
  return 'aguardar';
}

export const MODES = [
  { name: 'Simples', period: 50, decide: '4H', filter: '1D' },
  { name: 'Avançado', period: 21, decide: '1H', filter: '4H' },
] as const;

/** Executa ao abrir e repete no intervalo, enquanto a tela estiver aberta. */
export function usePolling<T>(load: () => Promise<T>, ms: number, key = '') {
  const [state, setState] = useState<{ key: string; data: T | null; error: string | null }>({ key, data: null, error: null });
  useEffect(() => {
    let alive = true;
    const run = () =>
      load().then(
        (data) => alive && setState({ key, data, error: null }),
        (e) => alive && setState((s) => ({ key, data: s.key === key ? s.data : null, error: String(e.message ?? e) })),
      );
    run();
    const id = window.setInterval(run, ms);
    return () => {
      alive = false;
      window.clearInterval(id);
    };
    // load muda a cada render; key identifica quando reiniciar
  }, [key, ms]);
  return state.key === key ? state : { key, data: null, error: null };
}
