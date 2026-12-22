import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { PlugZap, Clock, Database } from 'lucide-react';

type StateKind = 'aguardando' | 'desenvolvimento' | 'sem_dados';

interface EmptyStateProps {
  kind?: StateKind;
  title?: string;
  description?: string;
  action?: ReactNode;
}

const config: Record<StateKind, { icon: LucideIcon; title: string; description: string }> = {
  aguardando: {
    icon: PlugZap,
    title: 'Aguardando conexão',
    description: 'Esta área será alimentada quando a integração de dados for ativada.',
  },
  sem_dados: {
    icon: Database,
    title: 'Sem dados disponíveis',
    description: 'Nenhum registro encontrado. Os dados aparecerão aqui após a integração.',
  },
  desenvolvimento: {
    icon: Clock,
    title: 'Funcionalidade em desenvolvimento',
    description: 'Esta área está estruturada, mas ainda não está operacional nesta fase.',
  },
};

export function EmptyState({ kind = 'sem_dados', title, description, action }: EmptyStateProps) {
  const c = config[kind];
  const Icon = c.icon;
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      <div className="rounded-full border border-ink-600 bg-ink-800 p-3">
        <Icon className="h-5 w-5 text-slate-500" strokeWidth={1.6} />
      </div>
      <p className="text-sm font-medium text-slate-300">{title ?? c.title}</p>
      <p className="max-w-sm text-xs leading-relaxed text-slate-600">{description ?? c.description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
