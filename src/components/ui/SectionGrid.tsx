import { NavLink } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface SectionLink {
  to: string;
  label: string;
  icon: LucideIcon;
}

interface SectionGridProps {
  items: SectionLink[];
}

export function SectionGrid({ items }: SectionGridProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className="group flex items-center justify-between rounded-md border border-ink-700 bg-ink-850 px-4 py-3 transition-colors hover:border-ink-500 hover:bg-ink-800"
        >
          <span className="flex items-center gap-2.5 text-sm text-slate-300 group-hover:text-slate-100">
            <Icon className="h-4 w-4 text-info-400" strokeWidth={1.8} />
            {label}
          </span>
          <span className="text-xs text-slate-600 transition-transform group-hover:translate-x-0.5">→</span>
        </NavLink>
      ))}
    </div>
  );
}

interface InfoListProps {
  items: ReactNode[];
}

export function InfoList({ items }: InfoListProps) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-400">
          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-info-500" />
          {item}
        </li>
      ))}
    </ul>
  );
}
