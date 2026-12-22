/*
# Revogar privilégios do role anon (Fase 2 — endurecimento de segurança)

## 1. O que esta migration faz
O Postgres deste projeto concede por padrão (default privileges) privilégios
SELECT/INSERT/UPDATE/DELETE ao role `anon` em novas tabelas do schema `public`.
Mesmo com RLS ativo e nenhuma policy para `anon` (deny-all nas linhas),
recomenda-se revogar também os grants, para que o acesso anônimo fique
bloqueado em DUAS camadas: privileges (tabela) e policies (linhas).

## 2. Segurança
- Revoga todos os privilégios em TODAS as 6 tabelas do role `anon`.
- Nada muda para `authenticated` ou `service_role`.
- Sem alteração de dados ou estrutura.
*/

REVOKE ALL PRIVILEGES ON strategies FROM anon;
REVOKE ALL PRIVILEGES ON strategy_versions FROM anon;
REVOKE ALL PRIVILEGES ON app_settings FROM anon;
REVOKE ALL PRIVILEGES ON signals FROM anon;
REVOKE ALL PRIVILEGES ON simulated_operations FROM anon;
REVOKE ALL PRIVILEGES ON backtests FROM anon;
