import { Briefcase, ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';
import { StatCard } from '@/components/ui/StatCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SIMULATED_OPERATIONS } from '@/services/mockData';
import type { SimulatedOperation } from '@/types';

const statusTone = {
  Aberta: 'info',
  Encerrada: 'gain',
  Cancelada: 'neutral',
} as const;

const fmt = (v: number | null) => (v === null ? '—' : v.toLocaleString('pt-BR', { minimumFractionDigits: 2 }));

export default function Operacoes() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Briefcase}
        title="Operações"
        subtitle="Registro de operações simuladas — nenhuma ordem real é enviada"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Operações abertas" value="0" hint="Sem dados disponíveis" tone="info" />
        <StatCard label="Operações encerradas" value="0" hint="Sem dados disponíveis" />
        <StatCard label="Resultado acumulado" value="—" hint="Aguardando execução" />
        <StatCard label="Taxa de acerto" value="—" hint="Aguardando execução" />
      </div>

      <Panel title="Lista de operações simuladas">
        <DataTable<SimulatedOperation>
          columns={[
            { key: 'openedAt', header: 'Abertura' },
            { key: 'strategy', header: 'Estratégia' },
            { key: 'direction', header: 'Direção', align: 'center' },
            { key: 'entry', header: 'Entrada', align: 'right' },
            { key: 'stop', header: 'Stop', align: 'right' },
            { key: 'target', header: 'Alvo', align: 'right' },
            { key: 'exit', header: 'Saída', align: 'right' },
            { key: 'status', header: 'Status', align: 'center' },
          ]}
          rows={SIMULATED_OPERATIONS}
          renderCell={(row, key) => {
            if (key === 'openedAt') return <span className="font-mono text-xs text-slate-400">{row.openedAt}</span>;
            if (key === 'strategy') return <span className="text-slate-300">{row.strategy}</span>;
            if (key === 'direction')
              return (
                <span className={`text-xs font-medium ${row.direction === 'Long' ? 'text-gain-400' : 'text-loss-400'}`}>
                  {row.direction}
                </span>
              );
            if (key === 'status')
              return <StatusBadge label={row.status} tone={statusTone[row.status]} dot={false} />;
            return <span className="text-slate-400">{fmt(row[key as 'entry' | 'stop' | 'target' | 'exit'])}</span>;
          }}
          empty={
            <EmptyState
              kind="sem_dados"
              description="Nenhuma operação simulada registrada. As operações aparecerão quando o motor quantitativo registrar entradas, saídas, stop e alvo."
            />
          }
        />
      </Panel>

      <Panel title="Sobre as operações simuladas">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" strokeWidth={1.8} />
          <p className="text-xs leading-relaxed text-slate-500">
            Todas as operações nesta plataforma são simulações para pesquisa quantitativa. No mercado Spot, apenas
            operações Long são executáveis; sinais Short servem apenas para análise. Nenhuma conta de corretora é
            conectada e nenhuma ordem real é enviada.
          </p>
        </div>
      </Panel>
    </div>
  );
}
