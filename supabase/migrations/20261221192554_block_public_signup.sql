/*
# Bloquear novos cadastros públicos (uso exclusivamente pessoal)

## 1. O que esta migration faz
Cria um gatilho (trigger) na tabela de usuários do sistema de autenticação
(`auth.users`) que impede a criação de novas contas via cadastro público.
Somente o e-mail do proprietário (`dono@btcquantlab.app`) é aceito — e essa
conta JÁ EXISTE, portanto nenhum novo cadastro é possível.

## 2. Efeitos
- "Criar conta" pela tela pública passa a falhar no servidor, mesmo que alguém
  tente chamar a API diretamente.
- Login da conta proprietária, sair da conta e redefinição de senha continuam
  funcionando (não são afetados: são leitura/atualização, não inserção).
- Se um dia o proprietário quiser criar outra conta, bastará remover ou
  ajustar este gatilho.

## 3. Segurança
- Não altera policies RLS, grants, tabelas de dados nem a conta existente.
- Sem dados apagados ou modificados.
*/

CREATE OR REPLACE FUNCTION public.block_public_signup()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.email IS NOT NULL AND lower(NEW.email) = 'dono@btcquantlab.app' THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'Cadastro público desativado. Acesso exclusivo do proprietário.';
END;
$$;

DROP TRIGGER IF EXISTS trg_block_public_signup ON auth.users;
CREATE TRIGGER trg_block_public_signup
  BEFORE INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.block_public_signup();
