/*
# Corrigir search_path da função set_updated_at

## 1. O que esta migration faz
Recria a função `set_updated_at` (trigger de updated_at) fixando o
`search_path` para eliminar o aviso do linter de segurança
(function_search_path_mutable). Com search_path vazio, a função não pode
ser sequestrada por um search_path mutável durante a execução do trigger.

## 2. Segurança
- Nenhuma política ou grant é alterada.
- A função continua tendo o mesmo comportamento.
*/

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
