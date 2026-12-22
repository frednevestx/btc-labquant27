import { GitBranch, Save, Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CriterionList } from '@/components/strategies/CriterionList';
import { DEFAULT_STRATEGY } from '@/config/defaults';
import { STRATEGY_VERSIONS } from '@/services/mockData';

function CriterionPanel({ title, items }: { title: string; items: string[] }) {
  return (
    <Panel title={title}>
      <CriterionList items={items} />
    </Panel>
  );
}

export default function Estrategias() {
  const s = DEFAULT_STRATEGY;
  const editable = false;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={GitBranch}
        title="Estratégias"
        subtitle="Visualização e configuração das metodologias em estudo"
        actions={
          <div className="flex items-center gap-2">
            <button
              className="flex items-center gap-1.5 rounded-md border border-ink-600 bg-ink-800 px-3 py-1.5 text-xs text-slate-300 hover:bg-ink-700"
              title="Disponível em fase futura"
            >
              <Plus className="h-3.5 w-3.5" /> Nova estratégia
            </button>
            <button
              className="flex items-center gap-1.5 rounded-md border border-info-500/30 bg-info-500/10 px-3 py-1.5 text-xs text-info-300 hover:bg-info-500/20"
              title="Salvamento habilitado na integração com Supabase"
            >
              <Save className="h-3.5 w-3.5" /> Salvar
            </button>
          </div>
        }
      />

      <Panel title="Metodologia ativa em estudo">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-semibold text-slate-100">{s.name}</span>
            <StatusBadge label={`${s.version} · Em estudo`} tone="info" />
            <StatusBadge label={s.active ? 'Ativa' : 'Inativa'} tone="neutral" dot={false} />
            {s.timeIntervals.map((i) => (
              <span key={i} className="badge border border-ink-600 bg-ink-800 font-mono text-slate-400">{i}</span>
            ))}
          </div>
          <p className="max-w-3xl text-sm leading-relaxed text-slate-400">{s.description}</p>
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <CriterionPanel title="Critérios de entrada" items={s.criteria.entries} />
        <CriterionPanel title="Critérios de saída" items={s.criteria.exits} />
        <CriterionPanel title="Confirmações" items={s.criteria.confirmations} />
        <CriterionPanel title="Gestão de risco" items={s.criteria.riskManagement} />
      </div>

      <Panel title="Versionamento" subtitle="Histórico de versões da estratégia">
        <ul className="space-y-2">
          {STRATEGY_VERSIONS.map((v) => (
            <li key={v.version} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-ink-700 bg-ink-850 px-3.5 py-2.5">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-info-300">{v.version}</span>
                <span className="text-xs text-slate-400">{v.note}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] text-slate-600">{v.date}</span>
                {v.active ? <StatusBadge label="Atual" tone="info" dot={false} /> : null}
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11px] text-slate-600">
          O versionamento completo será ativado com a integração ao banco de dados. Modo atual: {editable ? 'edição' : 'visualização'}.
        </p>
      </Panel>

      <Panel title="Preparação para múltiplas estratégias">
        <p className="text-xs leading-relaxed text-slate-500">
          A arquitetura suporta o cadastro de várias estratégias com temporalidades independentes. Novas metodologias
          poderão ser adicionadas sem alterar a estrutura da plataforma.
        </p>
      </Panel>
    </div>
  );
}
