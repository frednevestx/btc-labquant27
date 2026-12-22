import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon?: LucideIcon;
  tone?: 'neutral' | 'gain' | 'loss' | 'info';
}

const toneClass = {
  neutral: 'text-slate-100',
  gain: 'text-gain-400',
  loss: 'text-loss-400',
  info: 'text-info-400',
};

export function StatCard({ label, value, hint, icon: Icon, tone = 'neutral' }: StatCardProps) {
  return (
    <div className="panel p-4">
      <div className="flex items-center justify-between">
        <span className="stat-label">{label}</span>
        {Icon ? <Icon className="h-3.5 w-3.5 text-slate-600" strokeWidth={1.8} /> : null}
      </div>
      <p className={`stat-value mt-2 ${toneClass[tone]}`}>{value}</p>
      {hint ? <p className="mt-1 text-[11px] text-slate-600">{hint}</p> : null}
    </div>
  );
}
