import { Newspaper } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';

// EUA (país 5), relevância alta (3), semana, em português.
const CALENDAR =
  'https://sslecal2.investing.com?importance=3&countries=5&calType=week&lang=12&columns=exc_flags,exc_currency,exc_importance,exc_actual,exc_forecast,exc_previous&features=datepicker,timezone,filters';

const NEWS =
  'https://www.tradingview-widget.com/embed-widget/timeline/?locale=br#' +
  encodeURIComponent(
    JSON.stringify({ feedMode: 'symbol', symbol: 'OKX:BTCUSDT', colorTheme: 'dark', displayMode: 'regular', width: '100%', height: '100%' }),
  );

export default function Noticias() {
  return (
    <div className="space-y-6">
      <PageHeader icon={Newspaper} title="Notícias" subtitle="Eventos e manchetes que podem mexer no preço" />
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Calendário econômico · EUA, alta relevância">
          <iframe title="Calendário econômico" src={CALENDAR} className="h-[600px] w-full rounded bg-white" />
          <a href="https://br.investing.com/economic-calendar" target="_blank" rel="noreferrer" className="mt-2 block text-xs text-info-400">
            Abrir no Investing.com
          </a>
        </Panel>
        <Panel title="Manchetes sobre Bitcoin · TradingView">
          <iframe title="Notícias de Bitcoin" src={NEWS} className="h-[600px] w-full rounded" />
        </Panel>
      </div>
    </div>
  );
}
