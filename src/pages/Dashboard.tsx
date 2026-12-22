import { Link } from 'react-router-dom';
import { LayoutDashboard, ArrowRight, CandlestickChart, Bot, History, Briefcase, Beaker, Radio, Settings, PlugZap, CircleAlert } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';
import { StatCard } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { SectionGrid } from '@/components/ui/SectionGrid';
import { INTEGRATIONS, DEFAULT_STRATEGY } from '@/config/defaults';
import { SIGNAL_HISTORY, SIMULATED_OPERATIONS } from '@/services/mockData';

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

export default function Dashboard() {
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
            const s = statusMap[int.status];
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
          <StatCard label="Preço BTC/USDT" value="—" hint="Aguardando conexão (OKX)" icon={CircleAlert} />
          <StatCard label="Variação 24h" value="—" hint="Aguardando conexão (OKX)" />
          <StatCard label="Sinais hoje" value="0" hint="Sem dados disponíveis" tone="info" />
          <StatCard label="Operações simuladas" value="0" hint="Sem dados disponíveis" />
        </div>
      </section>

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

      <p className="pb-2 text-center text-[11px] text-slate-700">
        {SIGNAL_HISTORY.length > 0 ? '' : 'Fase 1 · Interface e navegação — sem motor de trading conectado. Nenhuma ordem real é executada.'}
      </p>
    </div>
  );
}
