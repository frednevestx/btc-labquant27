import type { ReactNode } from 'react';

interface PanelProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function Panel({ title, subtitle, actions, children, className = '', bodyClassName = '' }: PanelProps) {
  return (
    <section className={`panel ${className}`}>
      {title ? (
        <header className="panel-header">
          <div>
            <h2 className="panel-title">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-xs text-slate-600">{subtitle}</p> : null}
          </div>
          {actions}
        </header>
      ) : null}
      <div className={bodyClassName || 'p-4'}>{children}</div>
    </section>
  );
}
