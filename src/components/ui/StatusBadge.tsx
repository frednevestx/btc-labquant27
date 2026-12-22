type BadgeTone = 'gain' | 'loss' | 'info' | 'neutral' | 'warning';

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
}

const toneClass: Record<BadgeTone, string> = {
  gain: 'bg-gain-500/10 text-gain-400 border border-gain-500/25',
  loss: 'bg-loss-500/10 text-loss-400 border border-loss-500/25',
  info: 'bg-info-500/10 text-info-300 border border-info-500/25',
  neutral: 'bg-ink-700 text-slate-400 border border-ink-600',
  warning: 'bg-amber-500/10 text-amber-400 border border-amber-500/25',
};

const dotClass: Record<BadgeTone, string> = {
  gain: 'bg-gain-400',
  loss: 'bg-loss-400',
  info: 'bg-info-400',
  neutral: 'bg-slate-500',
  warning: 'bg-amber-400',
};

export function StatusBadge({ label, tone = 'neutral', dot = true }: StatusBadgeProps) {
  return (
    <span className={`badge ${toneClass[tone]}`}>
      {dot ? <span className={`h-1.5 w-1.5 rounded-full ${dotClass[tone]}`} /> : null}
      {label}
    </span>
  );
}
