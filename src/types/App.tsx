import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/services/auth';
import { AppLayout } from '@/layout/AppLayout';
import AuthScreen from '@/pages/AuthScreen';
import Dashboard from '@/pages/Dashboard';
import MercadoBTC from '@/pages/MercadoBTC';
import InteligenciaRobot from '@/pages/InteligenciaRobot';
import Estrategias from '@/pages/Estrategias';
import Backtesting from '@/pages/Backtesting';
import Operacoes from '@/pages/Operacoes';
import Laboratorio from '@/pages/Laboratorio';
import HistoricoSinais from '@/pages/HistoricoSinais';
import Configuracoes from '@/pages/Configuracoes';
import Noticias from '@/pages/Noticias';

function ProtectedApp() {
  const { session, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950">
        <p className="text-sm text-slate-500">Carregando…</p>
      </div>
    );
  }
  if (!session) return <AuthScreen />;
  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/mercado" element={<MercadoBTC />} />
        <Route path="/inteligencia" element={<InteligenciaRobot />} />
        <Route path="/estrategias" element={<Estrategias />} />
        <Route path="/backtesting" element={<Backtesting />} />
        <Route path="/noticias" element={<Noticias />} />
        <Route path="/operacoes" element={<Operacoes />} />
        <Route path="/laboratorio" element={<Laboratorio />} />
        <Route path="/sinais" element={<HistoricoSinais />} />
        <Route path="/configuracoes" element={<Configuracoes />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <ProtectedApp />
      </HashRouter>
    </AuthProvider>
  );
}
