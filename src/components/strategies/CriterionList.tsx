import { CircleDashed } from 'lucide-react';

export function CriterionList({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-400">
          <CircleDashed className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-600" strokeWidth={1.6} />
          {item}
        </li>
      ))}
    </ul>
  );
}
