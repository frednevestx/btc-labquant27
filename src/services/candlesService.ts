import type { TimeInterval } from '@/types';
import { supabase } from '@/services/supabase';

export interface Candle {
  openTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SyncInfo {
  lastSyncedAt: string | null;
  lastError: string | null;
  totalCandles: number;
}

export interface CandlesResult {
  candles: Candle[];
  error: string | null;
}

export async function fetchCandles(interval: TimeInterval, limit = 300): Promise<CandlesResult> {
  const { data, error } = await supabase
    .from('candles')
    .select('open_time, open_price, high_price, low_price, close_price, volume')
    .eq('time_interval', interval)
    .order('open_time', { ascending: false })
    .limit(limit);

  if (error) return { candles: [], error: `Erro ao carregar candles: ${error.message}` };

  const candles = (data ?? [])
    .map((row) => ({
      openTime: new Date(row.open_time as string).getTime(),
      open: Number(row.open_price),
      high: Number(row.high_price),
      low: Number(row.low_price),
      close: Number(row.close_price),
      volume: Number(row.volume),
    }))
    .reverse();

  return { candles, error: null };
}

export async function fetchSyncInfo(): Promise<SyncInfo> {
  const [stateRes, countRes] = await Promise.all([
    supabase
      .from('sync_state')
      .select('last_synced_at, last_error')
      .eq('source', 'okx')
      .eq('entity', 'candles')
      .order('last_synced_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from('candles').select('open_time', { count: 'exact', head: true }),
  ]);

  return {
    lastSyncedAt: (stateRes.data as { last_synced_at: string } | null)?.last_synced_at ?? null,
    lastError: (stateRes.data as { last_error: string | null } | null)?.last_error ?? null,
    totalCandles: countRes.count ?? 0,
  };
}

// Dispara a atualização (o motor de coleta roda no servidor).
export async function triggerOkxSync(): Promise<string | null> {
  const { error } = await supabase.functions.invoke('okx-sync');
  return error ? `Falha ao atualizar: ${error.message}` : null;
}
