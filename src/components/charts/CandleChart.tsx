import type { Candle } from '@/services/candlesService';
import { ema } from '@/services/market';

interface CandleChartProps {
  candles: Candle[];
}

// Gráfico de candles + volume em SVG puro (sem dependências externas).
export function CandleChart({ candles }: CandleChartProps) {
  if (candles.length === 0) return null;

  const visible = candles.slice(-120);
  const highs = Math.max(...visible.map((c) => c.high));
  const lows = Math.min(...visible.map((c) => c.low));
  const maxVol = Math.max(...visible.map((c) => c.volume));

  const W = 1000;
  const H = 420;
  const PAD_R = 64;
  const PAD_T = 10;
  const PRICE_H = 300;
  const VOL_H = 80;
  const VOL_TOP = PAD_T + PRICE_H + 24;
  const chartW = W - PAD_R;
  const step = chartW / visible.length;
  const bodyW = Math.max(2, step * 0.6);

  const yPrice = (p: number) => PAD_T + ((highs - p) / (highs - lows || 1)) * PRICE_H;
  const yVol = (v: number) => VOL_TOP + VOL_H - (v / (maxVol || 1)) * VOL_H;

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const price = lows + (highs - lows) * (1 - f);
    return { y: PAD_T + f * PRICE_H, price };
  });

  const closes = candles.map((c) => c.close);
  const lines = [
    { period: 21, color: '#38bdf8' },
    { period: 50, color: '#fbbf24' },
  ].map((l) => ({
    ...l,
    points: ema(closes, l.period)
      .slice(-visible.length)
      // limita à área de preço
      .map((v, i) => `${i * step + step / 2},${Math.min(PAD_T + PRICE_H, Math.max(PAD_T, yPrice(v)))}`)
      .join(' '),
  }));

  const first = visible[0];
  const last = visible[visible.length - 1];
  const rising = last.close >= first.open;

  const fmtPrice = (p: number) => p.toLocaleString('pt-BR', { maximumFractionDigits: 0 });

  return (
    <div className="space-y-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Gráfico de candles BTC/USDT">
        {gridLines.map((g, i) => (
          <g key={i}>
            <line x1={0} x2={chartW} y1={g.y} y2={g.y} stroke="#21252c" strokeWidth={1} />
            <text x={chartW + 6} y={g.y + 4} fill="#64748b" fontSize={11} fontFamily="monospace">
              {fmtPrice(g.price)}
            </text>
          </g>
        ))}

        {visible.map((c, i) => {
          const x = i * step + step / 2;
          const up = c.close >= c.open;
          const color = up ? '#10b981' : '#ef4444';
          const yO = yPrice(c.open);
          const yC = yPrice(c.close);
          const top = Math.min(yO, yC);
          const h = Math.max(1, Math.abs(yC - yO));
          return (
            <g key={i}>
              <line x1={x} x2={x} y1={yPrice(c.high)} y2={yPrice(c.low)} stroke={color} strokeWidth={1} />
              <rect x={x - bodyW / 2} y={top} width={bodyW} height={h} fill={color} />
              <rect
                x={x - bodyW / 2}
                y={yVol(c.volume)}
                width={bodyW}
                height={Math.max(1, VOL_TOP + VOL_H - yVol(c.volume))}
                fill={color}
                opacity={0.45}
              />
            </g>
          );
        })}

        {lines.map((l) => (
          <polyline key={l.period} points={l.points} fill="none" stroke={l.color} strokeWidth={1.5} />
        ))}

        <text x={4} y={PAD_T + 12} fill="#94a3b8" fontSize={11} fontFamily="monospace">
          {fmtPrice(highs)}
        </text>
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-600">
        <span>
          {new Date(first.openTime).toLocaleDateString('pt-BR')} — {new Date(last.openTime).toLocaleDateString('pt-BR')}
        </span>
        <span className="flex items-center gap-3">
          <span style={{ color: '#38bdf8' }}>EMA 21</span>
          <span style={{ color: '#fbbf24' }}>EMA 50</span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-gain-500" /> alta
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-loss-500" /> baixa
          </span>
          <span className={rising ? 'text-gain-400' : 'text-loss-400'}>Últimos {visible.length} candles</span>
        </span>
      </div>
    </div>
  );
}
