import { useState } from 'react';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, CandlestickChart, Bot, FlaskConical, History,
  Briefcase, Beaker, Radio, Settings, Menu, X, Activity, LogOut,
} from 'lucide-react';
import { useAuth, signOut } from '@/services/auth';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/mercado', label: 'Mercado BTC', icon: CandlestickChart },
  { to: '/inteligencia', label: 'Inteligência do Robô', icon: Bot },
  { to: '/estrategias', label: 'Estratégias', icon: FlaskConical },
  { to: '/backtesting', label: 'Backtesting', icon: History },
  { to: '/operacoes', label: 'Operações', icon: Briefcase },
  { to: '/laboratorio', label: 'Laboratório', icon: Beaker },
  { to: '/sinais', label: 'Histórico de Sinais', icon: Radio },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { session } = useAuth();
  const email = session?.user.email ?? '';

  const nav = (
    <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
              isActive
                ? 'bg-ink-700 font-medium text-slate-100'
                : 'text-slate-400 hover:bg-ink-800 hover:text-slate-200'
            }`
          }
        >
          <Icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
          {label}
        </NavLink>
      ))}
    </nav>
  );

  const brand = (
    <div className="flex h-14 items-center gap-2.5 border-b border-ink-700 px-4">
      <div className="rounded-md border border-ink-600 bg-ink-800 p-1.5">
        <Activity className="h-4 w-4 text-gain-400" strokeWidth={2} />
      </div>
      <div className="leading-tight">
        <p className="text-sm font-semibold tracking-tight text-slate-100">BTC Quant Lab</p>
        <p className="text-[10px] uppercase tracking-wider text-slate-600">Terminal quantitativo</p>
      </div>
    </div>
  );

  const footer = (
    <div className="space-y-2 border-t border-ink-700 p-3">
      <div className="flex items-center justify-between rounded-md bg-ink-850 px-3 py-2">
        <span className="text-[11px] text-slate-500">Ativo</span>
        <span className="font-mono text-[11px] text-slate-300">BTC/USDT · Spot</span>
      </div>
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="truncate text-[11px] text-slate-500" title={email}>{email}</span>
        <button
          onClick={() => signOut()}
          className="flex items-center gap-1 rounded px-1.5 py-1 text-[11px] text-slate-500 transition-colors hover:text-loss-400"
          title="Encerrar sessão"
        >
          <LogOut className="h-3 w-3" /> Sair
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ink-950">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-ink-700 bg-ink-900 lg:flex">
        {brand}
        {nav}
        {footer}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-ink-700 bg-ink-900">
            {brand}
            {nav}
            {footer}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-ink-700 bg-ink-900/95 px-4 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-md border border-ink-600 bg-ink-800 p-1.5 text-slate-300"
              aria-label="Abrir menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <span className="text-sm font-semibold text-slate-100">BTC Quant Lab</span>
          </div>
          <span className="font-mono text-[11px] text-slate-500">BTC/USDT</span>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
