interface PriceChartProps {
  interval: string;
}

// Placeholder visual de gráfico. Nenhum preço é real ou inventado:
// o gráfico real será renderizado pelo motor Python / integração OKX.
export function PriceChart({ interval }: PriceChartProps) {
  return (
    <div className="relative flex h-full min-h-[380px] flex-col overflow-hidden rounded-md border border-ink-700 bg-ink-850">
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern id="grid" width="80" height="60" patternUnits="userSpaceOnUse">
            <path d="M 80 0 L 0 0 0 60" fill="none" stroke="#21252c" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
      </svg>
      <div className="relative flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
        <div className="rounded-full border border-ink-600 bg-ink-800 px-3 py-1.5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-info-400">BTC/USDT · {interval}</span>
        </div>
        <p className="text-sm font-medium text-slate-300">Aguardando conexão com fonte de dados</p>
        <p className="max-w-md text-xs leading-relaxed text-slate-600">
          A renderização de candles será ativada com a integração da OKX e o motor quantitativo em Python. Nenhum preço
          é exibido nesta fase.
        </p>
      </div>
      <div className="relative flex items-center justify-between border-t border-ink-700 bg-ink-900/80 px-4 py-2">
        <span className="text-[10px] uppercase tracking-wider text-slate-600">Volume</span>
        <span className="text-[10px] text-slate-600">Sem dados disponíveis</span>
      </div>
    </div>
  );
}
