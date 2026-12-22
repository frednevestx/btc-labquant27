import { useState } from 'react';
import { Settings, Save, PlugZap, Percent, Wallet, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { DEFAULT_SETTINGS, INTEGRATIONS } from '@/config/defaults';
import type { TimeInterval } from '@/types';

const ALL_INTERVALS: TimeInterval[] = ['1H', '4H', '1D', '1W'];

export default function Configuracoes() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const dirty = JSON.stringify(settings) !== JSON.stringify(DEFAULT_SETTINGS);

  const toggleInterval = (i: TimeInterval) => {
    setSettings((s) => ({
      ...s,
      intervals: s.intervals.includes(i)
        ? s.intervals.filter((x) => x !== i)
        : ALL_INTERVALS.filter((x) => s.intervals.includes(x) || x === i),
    }));
  };

  const numberField = (
    label: string,
    key: 'simulationCapital' | 'riskPerTrade' | 'maxDailyLoss' | 'feePercent' | 'slippagePercent',
    suffix: string,
    icon: typeof Wallet
  ) => (
    <div>
      <label className="stat-label mb-1.5 flex items-center gap-1.5">
        {(() => {
          const Icon = icon;
          return <Icon className="h-3 w-3" strokeWidth={1.8} />;
        })()}
        {label}
      </label>
      <div className="flex items-center rounded-md border border-ink-600 bg-ink-850 focus-within:border-info-500/50">
        <input
          type="number"
          value={settings[key]}
          onChange={(e) => setSettings((s) => ({ ...s, [key]: Number(e.target.value) }))}
          className="w-full bg-transparent px-3 py-2 font-mono text-sm text-slate-200 outline-none"
        />
        <span className="px-3 font-mono text-xs text-slate-600">{suffix}</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Settings}
        title="Configurações"
        subtitle="Parâmetros gerais do laboratório de simulação"
        actions={
          <button
            className={`flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs transition-colors ${
              dirty
                ? 'border border-info-500/30 bg-info-500/10 text-info-300 hover:bg-info-500/20'
                : 'cursor-not-allowed border border-ink-600 bg-ink-800 text-slate-600'
            }`}
            title={dirty ? 'Persistência habilitada na integração com Supabase' : 'Nenhuma alteração pendente'}
          >
            <Save className="h-3.5 w-3.5" /> Salvar
          </button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Ativo monitorado">
          <div className="space-y-3">
            <div>
              <label className="stat-label mb-1.5 block">Par de negociação</label>
              <input
                value={settings.asset}
                disabled
                className="w-full rounded-md border border-ink-600 bg-ink-850 px-3 py-2 font-mono text-sm text-slate-300"
              />
              <p className="mt-1.5 text-[11px] text-slate-600">Ativo inicial fixo nesta fase.</p>
            </div>
            <div>
              <label className="stat-label mb-1.5 block">Mercado</label>
              <input
                value={settings.market}
                disabled
                className="w-full rounded-md border border-ink-600 bg-ink-850 px-3 py-2 font-mono text-sm text-slate-300"
              />
              <p className="mt-1.5 text-[11px] text-slate-600">Apenas Spot. Operações Short não estão disponíveis neste mercado.</p>
            </div>
          </div>
        </Panel>

        <Panel title="Temporalidades">
          <div className="flex flex-wrap gap-2">
            {ALL_INTERVALS.map((i) => {
              const active = settings.intervals.includes(i);
              return (
                <button
                  key={i}
                  onClick={() => toggleInterval(i)}
                  className={`rounded-md border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                    active
                      ? 'border-info-500/40 bg-info-500/10 text-info-300'
                      : 'border-ink-600 bg-ink-850 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {i}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-slate-600">
            Temporalidades em análise pelas estratégias. Ao menos uma deve permanecer ativa.
          </p>
        </Panel>

        <Panel title="Capital de simulação e gestão de risco">
          <div className="grid gap-4 sm:grid-cols-3">
            {numberField('Capital inicial', 'simulationCapital', 'USDT', Wallet)}
            {numberField('Risco por operação', 'riskPerTrade', '%', ShieldCheck)}
            {numberField('Perda diária máxima', 'maxDailyLoss', '%', ShieldCheck)}
          </div>
        </Panel>

        <Panel title="Custos e taxas">
          <div className="grid gap-4 sm:grid-cols-2">
            {numberField('Taxa de corretagem', 'feePercent', '%', Percent)}
            {numberField('Slippage estimado', 'slippagePercent', '%', Percent)}
          </div>
          <p className="mt-3 text-[11px] text-slate-600">
            Estes valores serão aplicados pelo motor de backtesting para simular custos realistas de execução.
          </p>
        </Panel>
      </div>

      <Panel title="Integrações">
        <div className="space-y-2.5">
          {INTEGRATIONS.map((int) => (
            <div key={int.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-ink-700 bg-ink-850 px-3.5 py-2.5">
              <div>
                <p className="text-sm text-slate-300">{int.name}</p>
                <p className="mt-0.5 text-xs text-slate-600">{int.description}</p>
              </div>
              <StatusBadge
                label={int.status === 'desconectado' ? 'Aguardando conexão' : 'Em desenvolvimento'}
                tone={int.status === 'desconectado' ? 'warning' : 'info'}
              />
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-start gap-2.5 rounded-md border border-ink-700 bg-ink-850 p-3.5">
          <PlugZap className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" strokeWidth={1.8} />
          <p className="text-xs leading-relaxed text-slate-500">
            Nenhuma chave de API é solicitada nesta fase. A conexão com corretoras privadas não é suportada — a
            plataforma opera apenas com dados públicos de mercado e simulações.
          </p>
        </div>
      </Panel>
    </div>
  );
}
