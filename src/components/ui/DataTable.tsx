import type { ReactNode } from 'react';

interface DataTableProps<T> {
  columns: { key: string; header: string; align?: 'left' | 'right' | 'center'; width?: string }[];
  rows: T[];
  renderCell: (row: T, key: string) => ReactNode;
  empty?: ReactNode;
}

export function DataTable<T>({ columns, rows, renderCell, empty }: DataTableProps<T>) {
  if (rows.length === 0 && empty) return <>{empty}</>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-ink-700">
            {columns.map((c) => (
              <th
                key={c.key}
                className={`px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 ${
                  c.align === 'right' ? 'text-right' : c.align === 'center' ? 'text-center' : ''
                }`}
                style={c.width ? { width: c.width } : undefined}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-ink-800 last:border-0 transition-colors hover:bg-ink-850">
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={`px-4 py-3 ${
                    c.align === 'right' ? 'text-right font-mono' : c.align === 'center' ? 'text-center' : ''
                  }`}
                >
                  {renderCell(row, c.key)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
