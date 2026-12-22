import { History, Play, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';
import { StatCard } from '@/components/ui/StatCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { DEFAULT_STRATEGY } from '@/config/defaults';
import { BACKTEST_SUMMARIES } from '@/services/mockData';
import type { TimeInterval } from '@/types';

const INTERVALS: TimeInterval[] = ['1H', '4H', '1D', '1W'];
const PERIODS = ['30 dias', '90 dias', '6 meses', '1 ano', 'Personalizado'];

export default function Backtesting() {
  const [strategy] = useState(DEFAULT_STRATEGY.name);
  const [interval, setInterval] = useState<TimeInterval>('4H');
  const [period, setPeriod] = useState(PERIODS[1]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={History}
        title="Backtesting"
        subtitle="Simulações históricas das estratégias — executadas pelo motor Python"
      />

      <Panel title="Seleção de simulação">
        <div className="grid gap-4 lg:grid-cols-3">
          <div>
            <label className="stat-label mb-1.5 block">Estratégia</label>
            <select
              value={strategy}
              disabled
              className="w-full rounded-md border border-ink-600 bg-ink-850 px-3 py-2 text-sm text-slate-300"
            >
              <option>{strategy}</option>
            </select>
          </div>
          <div>
            <label className="stat-label mb-1.5 block">Temporalidade</label>
            <div className="flex items-center gap-1 rounded-md border border-ink-600 bg-ink-850 p-1">
              {INTERVALS.map((i) => (
                <button
                  key={i}
                  onClick={() => setInterval(i)}
                  className={`flex-1 rounded px-2 py-1 font-mono text-xs transition-colors ${
                    interval === i ? 'bg-info-500/15 font-medium text-info-300' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="stat-label mb-1.5 block">Período</label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="w-full rounded-md border border-ink-600 bg-ink-850 px-3 py-2 text-sm text-slate-300"
            >
              {PERIODS.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-ink-800 pt-4">
          <p className="text-[11px] text-slate-600">
            A execução do backtest depende do motor quantitativo em Python. Funcionalidade em desenvolvimento.
          </p>
          <button
            className="flex items-center gap-1.5 rounded-md border border-ink-600 bg-ink-800 px-3.5 py-1.5 text-xs text-slate-400"
            title="Disponível quando o motor Python for conectado"
          >
            <Play className="h-3.5 w-3.5" /> Executar backtest
          </button>
        </div>
      </Panel>

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Indicadores estatísticos</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total de trades" value="—" hint="Aguardando execução" />
          <StatCard label="Taxa de acerto" value="—" hint="Aguardando execução" tone="info" />
          <StatCard label="Fator de lucro" value="—" hint="Aguardando execução" />
          <StatCard label="Drawdown máximo" value="—" hint="Aguardando execução" tone="loss" />
        </div>
      </section>

      <Panel title="Comparação de resultados" subtitle="Execuções anteriores por estratégia e período">
        <DataTable
          columns={[
            { key: 'strategy', header: 'Estratégia' },
            { key: 'interval', header: 'Temporalidade' },
            { key: 'period', header: 'Período' },
            { key: 'status', header: 'Status', align: 'center' },
          ]}
          rows={BACKTEST_SUMMARIES.map((b) => ({ ...b, interval }))}
          renderCell={(row, key) => {
            if (key === 'strategy') return <span className="text-slate-300">{row.strategy}</span>;
            if (key === 'interval') return <span className="font-mono text-xs text-slate-400">{row.interval}</span>;
            if (key === 'period') return <span className="text-slate-400">{row.period}</span>;
            return (
              <StatusBadge
                label={row.status === 'nao_executado' ? 'Não executado' : 'Concluído'}
                tone={row.status === 'nao_executado' ? 'neutral' : 'gain'}
                dot={false}
              />
            );
          }}
          empty={<EmptyState kind="sem_dados" description="Nenhum backtest executado até o momento." />}
        />
      </Panel>

      <Panel title="Parâmetros avançados">
        <div className="flex items-start gap-3">
          <SlidersHorizontal className="mt-0.5 h-4 w-4 shrink-0 text-info-400" strokeWidth={1.8} />
          <p className="text-xs leading-relaxed text-slate-500">
            Ajustes de custos, slippage e gestão de risco do backtest serão configuráveis aqui, reaproveitando os
            valores definidos nas Configurações da plataforma.
          </p>
        </div>
      </Panel>
    </div>
  );
}
