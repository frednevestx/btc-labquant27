import { useState } from 'react';
import { LayoutDashboard, Check, X } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CandleChart } from '@/components/charts/CandleChart';
import { fetchLive, fetchTicker, trendOf, usePolling, MODES, REFRESH_MS } from '@/services/market';
import type { LiveCandle, Trend } from '@/services/market';

// Volume: último candle fechado acima da média dos 20 anteriores.
// Candle: fecha a favor da tendência, com corpo maior que a soma dos pavios.
function checks(candles: LiveCandle[], trend: Trend) {
  const closed = candles.filter((c) => c.closed);
  const last = closed[closed.length - 1];
  const previous = closed.slice(-21, -1);
  const volume = !!last && last.volume > previous.reduce((s, c) => s + c.volume, 0) / previous.length;
  const body = last ? last.close - last.open : 0;
  const direction = trend === 'alta' ? body > 0 : trend === 'baixa' ? body < 0 : false;
  const candle = direction && Math.abs(body) > last.high - last.low - Math.abs(body);
  return { volume, candle };
}

async function loadModes() {
  return Promise.all(
    MODES.map(async (m) => {
      const [decide, filter] = await Promise.all([fetchLive(m.decide), fetchLive(m.filter)]);
      const a = trendOf(decide, m.period);
      const trend: Trend = a === trendOf(filter, m.period) ? a : 'aguardar';
      const { volume, candle } = checks(decide, trend);
      const verdict: Trend = volume && candle ? trend : 'aguardar';
      const items = [
        { label: `EMA ${m.period} (${m.decide} e ${m.filter})`, ok: trend !== 'aguardar' },
        { label: 'Volume acima da média', ok: volume },
        { label: 'Candle de força', ok: candle },
      ];
      return { ...m, verdict, items, candles: decide };
    }),
  );
}

export default function Dashboard() {
  const [selected, setSelected] = useState(0);
  const ticker = usePolling(fetchTicker, 10_000);
  const modes = usePolling(loadModes, REFRESH_MS);
  const t = ticker.error ? null : ticker.data;
  const error = ticker.error ?? modes.error;
  const current = modes.data?.[selected];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboard}
        title="Painel"
        subtitle={t ? `BTC/USDT US$ ${t.price.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} · ${t.change24h.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% em 24h` : 'Carregando preço…'}
      />
      {error ? <p className="text-sm text-loss-400">OKX sem resposta: {error}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2">
        {(modes.error ? [] : modes.data ?? []).map((m, i) => (
          <button
            key={m.name}
            onClick={() => setSelected(i)}
            className={`panel p-4 text-left ${selected === i ? 'ring-1 ring-info-500/50' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-200">{m.name}</span>
              <StatusBadge label={m.verdict.toUpperCase()} tone={m.verdict === 'alta' ? 'gain' : m.verdict === 'baixa' ? 'warning' : 'info'} />
            </div>
            <ul className="mt-3 space-y-1.5">
              {m.items.map((item) => (
                <li key={item.label} className="flex items-center gap-2 text-xs text-slate-400">
                  {item.ok ? <Check className="h-3.5 w-3.5 text-gain-400" /> : <X className="h-3.5 w-3.5 text-loss-400" />}
                  {item.label}
                </li>
              ))}
            </ul>
          </button>
        ))}
      </div>

      {current ? (
        <Panel title={`Gráfico ${current.decide} · modo ${current.name}`}>
          <CandleChart candles={current.candles} />
        </Panel>
      ) : null}

      <p className="text-center text-[11px] text-slate-600">
        Regra em estudo, ainda sem resultado aprovado. Não é recomendação. Confira as notícias antes de agir.
      </p>
    </div>
  );
}
