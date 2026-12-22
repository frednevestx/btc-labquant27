# Project memory

## Product intent & audience

- **BTC Quant Lab**: terminal profissional de pesquisa quantitativa e desenvolvimento de estratégias algorítmicas para Bitcoin. Fase 1: apenas interface, navegação e organização de código (sem motor de trading, banco completo ou operações financeiras).
- Evolução futura: análise, backtesting e operação automatizada com Supabase + motor Python independente (a lógica de trading não deve ficar no frontend).
- Público: traders/pesquisadores quant, idioma **português brasileiro** em toda a UI.
- Escopo fixo: ativo inicial **BTC/USDT**, mercado **Spot**, estratégia em estudo **CRT + TBS**. Arquitetura preparada para múltiplas estratégias, temporalidades e sinais Long/Short (sem presumir Short disponível no Spot).
- Autenticação ativa: tela de login implementada; conta proprietária única com acesso exclusivo a todas as páginas; cadastros públicos desativados; sem recuperação de senha por e-mail nesta fase. Credenciais não devem ser armazenadas ou exibidas em memória ou código.

## Brand personality & voice

- Terminal quantitativo profissional e técnico (referência: TradingView), não dashboard admin genérico.
- Tom sóbrio, preciso, orientado a dados; evitar linguagem promocional.

## Visual design & UX direction

- Tema escuro: fundo preto/grafite; verde = positivo, vermelho = negativo, azul = info técnica.
- Menu lateral fixo, responsivo (vira gaveta no mobile); gráficos e tabelas com aparência profissional.
- 9 páginas no menu: Dashboard, Mercado BTC, Inteligência do Robô, Estratégias, Backtesting, Operações, Laboratório, Histórico de Sinais, Configurações — todas com navegação funcional e identidade consistente.
- Padrão para ausência de dados: exibir explicitamente "Aguardando conexão", "Sem dados disponíveis" ou "Funcionalidade em desenvolvimento". **Nunca inventar preços, sinais, resultados ou rentabilidade.**

## Decisions, constraints & rationale

- Stack: React + TypeScript + Vite + Tailwind + lucide-react; sem dependências extras desnecessárias.
- Estrutura: `src/pages/`, `src/components/ui/`, `src/components/charts/`, `src/layout/AppLayout.tsx`, `src/types/index.ts`, `src/config/defaults.ts`, `src/services/mockData.ts` (estruturas vazias prontas para Supabase/Python).
- Navegação entre páginas implementada em `App.tsx`; login autentica antes do acesso às páginas.
- Funcional implementado: navegação, seleção de temporalidades (1H/4H/1D/1W), formulários de Configurações (capital, risco, taxas, temporalidades, integrações — persistência aguardando Supabase), tabelas prontas para Operações e Histórico de Sinais.
- Apenas estrutural: gráficos de candles, indicadores, execução de backtests, registro de sinais/operações — aguardando integração OKX, banco de dados e motor Python.
- Proibições: sem ordens reais, sem conexão a contas privadas, sem solicitação ou armazenamento de chaves de API.
- Trabalhar economicamente: reutilizar componentes, não refatorar extensivamente, não implementar fora de escopo.

## Open questions & assumptions

- Formas de persistência das Configurações ainda indefinidas (aguardando Supabase).
- Detalhes da integração OKX e do contrato com o motor Python ainda por definir.
- Versionamento de estratégias: estrutura reservada, mecanismo ainda não especificado.
- Como serão representados sinais Short na UI dado o mercado Spot inicial — a decidir.
- Gestão de contas (troca de senha, futuros usuários/funções) ainda sem mecanismo definido.