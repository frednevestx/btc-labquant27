import { Radio, Filter } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';
import { StatCard } from '@/components/ui/StatCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SIGNAL_HISTORY } from '@/services/mockData';
import type { SignalRecord } from '@/types';

const statusTone = {
  Aprovado: 'gain',
  Descartado: 'loss',
  Pendente: 'warning',
} as const;

export default function HistoricoSinais() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Radio}
        title="Histórico de Sinais"
        subtitle="Registro completo dos sinais identificados pelo motor de análise"
        actions={
          <button
            className="flex items-center gap-1.5 rounded-md border border-ink-600 bg-ink-800 px-3 py-1.5 text-xs text-slate-400"
            title="Filtros habilitados na integração com o banco de dados"
          >
            <Filter className="h-3.5 w-3.5" /> Filtrar
          </button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Sinais registrados" value="0" hint="Sem dados disponíveis" />
        <StatCard label="Aprovados" value="0" hint="Sem dados disponíveis" tone="gain" />
        <StatCard label="Descartados" value="0" hint="Sem dados disponíveis" tone="loss" />
        <StatCard label="Taxa de aprovação" value="—" hint="Aguardando execução" tone="info" />
      </div>

      <Panel title="Registro de sinais" subtitle="Data, horário, temporalidade, estratégia, condições e justificativas">
        <DataTable<SignalRecord>
          columns={[
            { key: 'datetime', header: 'Data / Horário' },
            { key: 'interval', header: 'Temporalidade', align: 'center' },
            { key: 'strategy', header: 'Estratégia' },
            { key: 'direction', header: 'Direção', align: 'center' },
            { key: 'conditions', header: 'Condições identificadas' },
            { key: 'rationale', header: 'Justificativa' },
            { key: 'status', header: 'Status', align: 'center' },
          ]}
          rows={SIGNAL_HISTORY}
          renderCell={(row, key) => {
            if (key === 'datetime') return <span className="font-mono text-xs text-slate-400">{row.datetime}</span>;
            if (key === 'interval') return <span className="font-mono text-xs text-slate-400">{row.interval}</span>;
            if (key === 'strategy') return <span className="text-slate-300">{row.strategy}</span>;
            if (key === 'direction')
              return (
                <span className={`text-xs font-medium ${row.direction === 'Long' ? 'text-gain-400' : 'text-loss-400'}`}>
                  {row.direction}
                </span>
              );
            if (key === 'conditions') return <span className="text-slate-400">{row.conditions.join(', ')}</span>;
            if (key === 'rationale') return <span className="text-slate-500">{row.rationale}</span>;
            return <StatusBadge label={row.status} tone={statusTone[row.status]} dot={false} />;
          }}
          empty={
            <EmptyState
              kind="sem_dados"
              description="Nenhum sinal registrado. Cada entrada incluirá data, horário, temporalidade, estratégia, condições identificadas e a justificativa de aprovação ou descarte."
            />
          }
        />
      </Panel>
    </div>
  );
}
