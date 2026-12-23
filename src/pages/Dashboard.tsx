import { Link } from 'react-router-dom';
import { LayoutDashboard, ArrowRight, CandlestickChart, Bot, History, Briefcase, Beaker, Radio, Settings, PlugZap, CircleAlert } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { SectionGrid } from '@/components/ui/SectionGrid';
import { INTEGRATIONS, DEFAULT_STRATEGY } from '@/config/defaults';
import { supabase } from '@/services/supabase';
import { fetchLive, fetchTicker, trendOf, usePolling, MODES, REFRESH_MS } from '@/services/market';

const statusMap = {
  desconectado: { label: 'Aguardando conexão', tone: 'warning' as const },
  em_desenvolvimento: { label: 'Em desenvolvimento', tone: 'info' as const },
  conectado: { label: 'Conectado', tone: 'gain' as const },
};

const SECTIONS = [
  { to: '/mercado', label: 'Mercado BTC', icon: CandlestickChart },
  { to: '/inteligencia', label: 'Inteligência do Robô', icon: Bot },
  { to: '/estrategias', label: 'Estratégias', icon: Beaker },
  { to: '/backtesting', label: 'Backtesting', icon: History },
  { to: '/operacoes', label: 'Operações', icon: Briefcase },
  { to: '/laboratorio', label: 'Laboratório', icon: Beaker },
  { to: '/sinais', label: 'Histórico de Sinais', icon: Radio },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
];

async function count(table: 'signals' | 'simulated_operations') {
  const { count: total, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
  if (error) throw new Error(error.message);
  return total ?? 0;
}

async function loadTrends() {
  return Promise.all(
    MODES.map(async (m) => {
      const [decide, filter] = await Promise.all([fetchLive(m.decide), fetchLive(m.filter)]);
      const a = trendOf(decide, m.period);
      return { ...m, trend: a === trendOf(filter, m.period) ? a : ('aguardar' as const) };
    }),
  );
}

export default function Dashboard() {
  const ticker = usePolling(fetchTicker, 10_000);
  const trends = usePolling(loadTrends, REFRESH_MS);
  const db = usePolling(async () => ({ signals: await count('signals'), ops: await count('simulated_operations') }), REFRESH_MS);
  const live = (p: { data: unknown; error: string | null }) =>
    p.error ? { label: 'Sem resposta', tone: 'warning' as const }
    : p.data ? statusMap.conectado
    : { label: 'Verificando…', tone: 'info' as const };
  const status: Record<string, { label: string; tone: 'warning' | 'info' | 'gain' }> = {
    okx: live(ticker),
    database: live(db),
    'quant-engine': { label: 'Manual (local)', tone: 'info' },
  };
  const t = ticker.error ? null : ticker.data;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboard}
        title="Dashboard"
        subtitle="Visão geral do laboratório quantitativo de Bitcoin"
      />

      <Panel title="Status das integrações">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {INTEGRATIONS.map((int) => {
            const s = status[int.id];
            return (
              <div key={int.id} className="rounded-md border border-ink-700 bg-ink-850 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-medium text-slate-200">
                    <PlugZap className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.8} />
                    {int.name}
                  </span>
                  <StatusBadge label={s.label} tone={s.tone} />
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{int.description}</p>
              </div>
            );
          })}
        </div>
      </Panel>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Indicadores de desempenho</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Preço BTC/USDT" value={t ? `US$ ${t.price.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}` : '—'} hint={ticker.error ?? 'OKX · a cada 10 s'} icon={CircleAlert} />
          <StatCard label="Variação 24h" value={t ? `${t.change24h.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%` : '—'} hint="OKX" />
          <StatCard label="Sinais registrados" value={db.data ? String(db.data.signals) : '—'} hint="Total no banco" tone="info" />
          <StatCard label="Operações simuladas" value={db.data ? String(db.data.ops) : '—'} hint="Total no banco" />
        </div>
      </section>

      <Panel title="Tendência por EMA · em estudo (não é recomendação)">
        {trends.error ? <p className="text-xs text-loss-400">{trends.error}</p> : null}
        <div className="grid gap-3 sm:grid-cols-2">
          {(trends.data ?? []).map((m) => (
            <div key={m.name} className="rounded-md border border-ink-700 bg-ink-850 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-200">{m.name} · EMA {m.period}</span>
                <StatusBadge label={m.trend.toUpperCase()} tone={m.trend === 'alta' ? 'gain' : m.trend === 'baixa' ? 'warning' : 'info'} />
              </div>
              <p className="mt-1.5 text-xs text-slate-600">Decide no {m.decide}, filtro no {m.filter}. Regra reprovada no backtest.</p>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel
          title="Sinais recentes"
          actions={
            <Link to="/sinais" className="flex items-center gap-1 text-xs text-info-400 hover:text-info-300">
              Ver histórico <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          <EmptyState kind="sem_dados" description="Os sinais serão registrados quando o motor quantitativo em Python estiver conectado." />
        </Panel>

        <Panel
          title="Operações simuladas"
          actions={
            <Link to="/operacoes" className="flex items-center gap-1 text-xs text-info-400 hover:text-info-300">
              Ver operações <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          <EmptyState kind="sem_dados" description="Nenhuma operação simulada registrada. Sem dados disponíveis." />
        </Panel>
      </div>

      <Panel
        title="Resumo das estratégias"
        actions={
          <Link to="/estrategias" className="flex items-center gap-1 text-xs text-info-400 hover:text-info-300">
            Configurar <ArrowRight className="h-3 w-3" />
          </Link>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-ink-700 bg-ink-850 p-3.5">
          <div>
            <p className="text-sm font-medium text-slate-200">{DEFAULT_STRATEGY.name}</p>
            <p className="mt-0.5 max-w-xl text-xs text-slate-600">{DEFAULT_STRATEGY.methodology}</p>
          </div>
          <StatusBadge label={`${DEFAULT_STRATEGY.version} · Em estudo`} tone="info" />
        </div>
      </Panel>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Acesso rápido</h2>
        <SectionGrid items={SECTIONS} />
      </section>

      <p className="pb-2 text-center text-[11px] text-slate-700">Somente monitoramento e estudo. Nenhuma ordem real é executada.</p>
    </div>
  );
}
