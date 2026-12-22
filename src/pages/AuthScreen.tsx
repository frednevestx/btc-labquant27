import { useState } from 'react';
import type { FormEvent } from 'react';
import { Activity, LogIn, CircleAlert } from 'lucide-react';
import { signIn } from '@/services/auth';

export default function AuthScreen() {
  const [mode, setMode] = useState<'signin'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    if (mode === 'signin') {
      setError(await signIn(email, password));
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="rounded-md border border-ink-600 bg-ink-800 p-2.5">
            <Activity className="h-5 w-5 text-gain-400" strokeWidth={2} />
          </div>
          <h1 className="text-lg font-semibold text-slate-100">BTC Quant Lab</h1>
          <p className="text-xs text-slate-500">Terminal quantitativo · Acesso restrito</p>
        </div>

        <div className="panel p-5">
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="stat-label mb-1.5 block">E-mail</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-ink-600 bg-ink-850 px-3 py-2 text-sm text-slate-200 outline-none focus:border-info-500/50"
                placeholder="voce@exemplo.com"
              />
            </div>
            <div>
              <label className="stat-label mb-1.5 block">Senha</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-ink-600 bg-ink-850 px-3 py-2 text-sm text-slate-200 outline-none focus:border-info-500/50"
                placeholder="Mínimo de 6 caracteres"
              />
            </div>

            {error ? (
              <p className="flex items-start gap-1.5 rounded-md border border-loss-500/25 bg-loss-500/10 px-3 py-2 text-xs text-loss-400">
                <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-info-500/30 bg-info-500/10 px-3 py-2 text-sm text-info-300 transition-colors hover:bg-info-500/20 disabled:opacity-50"
            >
              {mode === 'signin' ? (
                <>
                  <LogIn className="h-4 w-4" /> {loading ? 'Entrando…' : 'Entrar'}
                </>
              ) : null}
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-600">
          Ambiente de pesquisa quantitativa. Nenhuma ordem real é executada e nenhuma conta de corretora é conectada.
        </p>
      </div>
    </div>
  );
}
