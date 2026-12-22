import { Bot, BrainCircuit, TrendingUp, ListChecks, MessageSquareText } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function InteligenciaRobot() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Bot}
        title="Inteligência do Robô"
        subtitle="Análise contextual e justificativas das decisões do sistema"
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Contexto de mercado">
          <EmptyState
            kind="aguardando"
            description="O contexto de mercado (estrutura de preços, volatilidade e regime) será montado a partir dos dados da OKX."
          />
        </Panel>

        <Panel title="Tendência identificada">
          <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
            <TrendingUp className="h-5 w-5 text-slate-600" strokeWidth={1.6} />
            <p className="text-sm font-medium text-slate-300">Aguardando conexão</p>
            <p className="max-w-sm text-xs leading-relaxed text-slate-600">
              A tendência (alta, baixa ou lateral) será identificada pelo motor quantitativo. Sem dados disponíveis.
            </p>
          </div>
        </Panel>
      </div>

      <Panel title="Condições analisadas">
        <div className="flex items-start gap-3 px-1 py-1">
          <ListChecks className="mt-0.5 h-4 w-4 shrink-0 text-info-400" strokeWidth={1.8} />
          <div className="flex-1">
            <EmptyState
              kind="desenvolvimento"
              description="Cada condição avaliada pela estratégia (com status atendido ou não) será listada aqui, alimentada pelo motor em Python."
            />
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Sinais encontrados">
          <EmptyState
            kind="sem_dados"
            description="Os sinais Long e Short identificados aparecerão aqui. No mercado Spot, apenas operações Long serão executáveis."
          />
        </Panel>

        <Panel title="Justificativas das decisões">
          <div className="flex items-start gap-3 px-1 py-1">
            <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-info-400" strokeWidth={1.8} />
            <div className="flex-1">
              <EmptyState
                kind="desenvolvimento"
                description="O racional de aprovação ou descarte de cada sinal será explicado em linguagem natural pelo motor de análise."
              />
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="Arquitetura prevista">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-ink-700 bg-ink-850 p-3.5">
          <p className="max-w-xl text-xs leading-relaxed text-slate-500">
            A inteligência do robô será processada por um motor Python independente, que enviará análises e sinais para
            esta interface via Supabase.
          </p>
          <StatusBadge label="Motor Python · Em desenvolvimento" tone="info" />
        </div>
      </Panel>

      <div className="pb-2 text-center">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-700">
          <BrainCircuit className="h-3 w-3" /> Nenhuma decisão automatizada é executada nesta fase.
        </span>
      </div>
    </div>
  );
}
