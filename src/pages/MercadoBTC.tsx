import { useCallback, useEffect, useState } from 'react';
import { CandlestickChart, RefreshCw, CircleAlert, CircleCheck } from 'lucide-react';
import type { TimeInterval } from '@/types';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';
import { EmptyState } from '@/components/ui/EmptyState';
import { CandleChart } from '@/components/charts/CandleChart';
import { fetchCandles, fetchSyncInfo, triggerOkxSync } from '@/services/candlesService';
import type { Candle, SyncInfo } from '@/services/candlesService';

const INTERVALS: TimeInterval[] = ['1H', '4H', '1D', '1W'];

export default function MercadoBTC() {
  const [interval, setInterval] = useState<TimeInterval>('1H');
  const [candles, setCandles] = useState<Candle[]>([]);
  const [syncInfo, setSyncInfo] = useState<SyncInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (iv: TimeInterval) => {
    setLoading(true);
    const [candleRes, info] = await Promise.all([fetchCandles(iv), fetchSyncInfo()]);
    setCandles(candleRes.candles);
    setError(candleRes.error);
    setSyncInfo(info);
    setLoading(false);
  }, []);

  useEffect(() => {
    load(interval);
  }, [interval, load]);

  const handleSync = async () => {
    setSyncing(true);
    await triggerOkxSync();
    await load(interval);
    setSyncing(false);
  };

  const last = candles.length > 0 ? candles[candles.length - 1] : null;
  const prev = candles.length > 1 ? candles[candles.length - 2] : null;
  const change = last && prev ? ((last.close - prev.close) / prev.close) * 100 : null;
  const lastSyncLabel = syncInfo?.lastSyncedAt
    ? new Date(syncInfo.lastSyncedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
    : null;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={CandlestickChart}
        title="Mercado BTC"
        subtitle="Dados reais BTC/USDT · Mercado Spot · Fonte: OKX"
        actions={
          <div className="flex items-center gap-2">
            <span className="hidden text-[11px] text-slate-600 sm:inline">
              {lastSyncLabel ? `Última atualização: ${lastSyncLabel}` : 'Sem atualização registrada'}
            </span>
            <button
              onClick={handleSync}
              disabled={syncing}
              className="flex items-center gap-1.5 rounded-md border border-info-500/30 bg-info-500/10 px-3 py-1.5 text-xs text-info-300 transition-colors hover:bg-info-500/20 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Atualizando…' : 'Atualizar'}
            </button>
            <div className="flex items-center gap-1 rounded-md border border-ink-700 bg-ink-850 p-1">
              {INTERVALS.map((i) => (
                <button
                  key={i}
                  onClick={() => setInterval(i)}
                  className={`rounded px-3 py-1 font-mono text-xs transition-colors ${
                    interval === i ? 'bg-info-500/15 font-medium text-info-300' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>
        }
      />

      {error ? (
        <div className="flex items-center gap-2 rounded-md border border-loss-500/25 bg-loss-500/10 px-4 py-3 text-sm text-loss-400">
          <CircleAlert className="h-4 w-4 shrink-0" /> {error}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="panel p-4">
          <span className="stat-label">Último fechamento</span>
          <p className={`stat-value mt-2 ${change === null ? 'text-slate-100' : change >= 0 ? 'text-gain-400' : 'text-loss-400'}`}>
            {last ? `US$ ${last.close.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-slate-600">
            {change !== null ? (
              <span className={change >= 0 ? 'text-gain-400' : 'text-loss-400'}>
                {change >= 0 ? '▲' : '▼'} {Math.abs(change).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% vs candle anterior
              </span>
            ) : (
              'Sem dados disponíveis'
            )}
          </p>
        </div>
        <div className="panel p-4">
          <span className="stat-label">Máxima do período</span>
          <p className="stat-value mt-2 text-slate-100">
            {candles.length > 0 ? `US$ ${Math.max(...candles.map((c) => c.high)).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-slate-600">{candles.length} candles carregados</p>
        </div>
        <div className="panel p-4">
          <span className="stat-label">Mínima do período</span>
          <p className="stat-value mt-2 text-slate-100">
            {candles.length > 0 ? `US$ ${Math.min(...candles.map((c) => c.low)).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-slate-600">Temporalidade {interval}</p>
        </div>
        <div className="panel p-4">
          <span className="stat-label">Volume do último candle</span>
          <p className="stat-value mt-2 text-info-400">
            {last ? last.volume.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : '—'}
          </p>
          <p className="mt-1 text-[11px] text-slate-600">BTC negociados</p>
        </div>
      </div>

      <Panel title="Gráfico BTC/USDT" subtitle={`Temporalidade ${interval} · candles reais (OKX)`}>
        {loading ? (
          <div className="flex h-[420px] items-center justify-center">
            <p className="text-sm text-slate-500">Carregando dados…</p>
          </div>
        ) : candles.length > 0 ? (
          <CandleChart candles={candles} />
        ) : (
          <EmptyState
            kind="sem_dados"
            title="Sem dados disponíveis"
            description={`Nenhum candle armazenado para a temporalidade ${interval}. Clique em "Atualizar" para coletar da OKX.`}
          />
        )}
      </Panel>

      <Panel title="Estado da coleta (OKX)">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-ink-700 bg-ink-850 p-3.5">
          <div className="flex items-center gap-2.5">
            {syncInfo?.lastError ? (
              <CircleAlert className="h-4 w-4 text-loss-400" />
            ) : (
              <CircleCheck className="h-4 w-4 text-gain-400" />
            )}
            <div>
              <p className="text-sm text-slate-300">
                {syncInfo?.lastError ? 'Última coleta com erro' : 'Coleta operando via API pública da OKX'}
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                {syncInfo
                  ? `${syncInfo.totalCandles.toLocaleString('pt-BR')} candles armazenados · última sincronização ${lastSyncLabel ?? '—'}`
                  : 'Sem dados disponíveis'}
              </p>
              {syncInfo?.lastError ? <p className="mt-1 text-[11px] text-loss-400">{syncInfo.lastError}</p> : null}
            </div>
          </div>
          <span className="badge border border-gain-500/25 bg-gain-500/10 text-gain-400">
            <span className="h-1.5 w-1.5 rounded-full bg-gain-400" />
            API pública · sem credenciais
          </span>
        </div>
      </Panel>
    </div>
  );
}
