import { Beaker, FlaskConical, Scale, Layers } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';
import { EmptyState } from '@/components/ui/EmptyState';
import { DEFAULT_STRATEGY } from '@/config/defaults';
import { LAB_EXPERIMENTS } from '@/services/mockData';

export default function Laboratorio() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Beaker}
        title="Laboratório"
        subtitle="Experimentos comparativos entre estratégias e parâmetros"
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Comparação de estratégias">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-ink-700 bg-ink-850 p-3.5">
              <span className="flex items-center gap-2 text-sm text-slate-300">
                <FlaskConical className="h-4 w-4 text-info-400" strokeWidth={1.8} />
                {DEFAULT_STRATEGY.name}
              </span>
              <span className="badge border border-ink-600 bg-ink-800 text-slate-500">Única estratégia cadastrada</span>
            </div>
            <EmptyState
              kind="sem_dados"
              description="A comparação entre estratégias será possível quando houver mais de uma metodologia cadastrada e resultados de backtest."
            />
          </div>
        </Panel>

        <Panel title="Comparação de parâmetros">
          <EmptyState
            kind="desenvolvimento"
            description="Será possível testar variações de parâmetros de uma mesma estratégia (entradas, confirmações, gestão de risco) e comparar os resultados lado a lado."
          />
        </Panel>
      </div>

      <Panel title="Experimentos">
        {LAB_EXPERIMENTS.length === 0 ? (
          <EmptyState
            kind="desenvolvimento"
            description="Os experimentos serão criados e acompanhados aqui quando o motor de backtesting em Python estiver integrado."
          />
        ) : null}
      </Panel>

      <Panel title="Escopo do laboratório">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-md border border-ink-700 bg-ink-850 p-3.5">
            <Scale className="mt-0.5 h-4 w-4 shrink-0 text-info-400" strokeWidth={1.8} />
            <p className="text-xs leading-relaxed text-slate-500">
              Comparação justa entre cenários, mantendo custos, taxas e gestão de risco idênticos entre os testes.
            </p>
          </div>
          <div className="flex items-start gap-3 rounded-md border border-ink-700 bg-ink-850 p-3.5">
            <Layers className="mt-0.5 h-4 w-4 shrink-0 text-info-400" strokeWidth={1.8} />
            <p className="text-xs leading-relaxed text-slate-500">
              Suporte a múltiplas temporalidades e ativos futuros, com arquitetura preparada para o motor Python.
            </p>
          </div>
        </div>
      </Panel>
    </div>
  );
}
