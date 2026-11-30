-- ============================================================================
-- GYM CONTROL - MASSA DE DADOS PARA APRESENTAÇÃO (SEED COMPLETO)
-- Disciplina: Banco de Dados | Autores: Luiza Dorr Darze & Afonso dos Santos Silva
-- ============================================================================

-- Limpa os dados existentes e reinicia as sequências (IDs) para evitar conflitos
TRUNCATE TABLE acesso, pagamento, matricula, plano_modalidade, modalidade, plano, instrutor, aluno
RESTART IDENTITY CASCADE;

-- ============================================================================
-- 1. INSTRUTORES (4 profissionais com CREF ativo)
-- ============================================================================
INSERT INTO instrutor (nome, cpf, cref, especialidade, salario, data_admissao) VALUES
('Carlos Eduardo Andrade', '11122233344', '012345-G/BA', 'Musculação e Hipertrofia', 4200.00, '2023-03-10'),
('Fernanda Lima Souza', '22233344455', '054321-G/BA', 'Cross Training e Funcional', 4500.00, '2023-08-15'),
('Rafael Mendes Oliveira', '33344455566', '098765-G/BA', 'Pilates e Spinning', 4100.00, '2024-01-20'),
('Juliana Castro Rocha', '44455566677', '077889-G/BA', 'Muay Thai e Artes Marciais', 3900.00, '2024-06-05');

-- ============================================================================
-- 2. MODALIDADES (As 6 modalidades descritas no projeto)
-- ============================================================================
INSERT INTO modalidade (nome, descricao, id_instrutor) VALUES
('Musculação', 'Treinamento resistido com pesos livres, máquinas guiadas e acompanhamento de ficha', 1),
('Funcional', 'Circuito dinâmico focado em mobilidade, agilidade, core e condicionamento geral', 2),
('Cross', 'Treinamento de alta intensidade combinando levantamento de peso olímpico e ginástica', 2),
('Spinning', 'Aulas coletivas de ciclismo indoor com alta queima calórica e ritmo musical', 3),
('Pilates', 'Método de controle muscular, flexibilidade, respiração e fortalecimento postural', 3),
('Muay Thai', 'Arte marcial tailandesa focada em técnica de golpes, defesa pessoal e resistência', 4);

-- ============================================================================
-- 3. PLANOS (RN03: Limites de desconto por fidelidade: 0%, 10%, 20% e 30%)
-- ============================================================================
INSERT INTO plano (nome, valor_mensal, duracao_meses, desconto_maximo, descricao) VALUES
('Mensal Essencial', 130.00, 1, 0.00, 'Acesso livre à Musculação sem contrato de fidelidade'),
('Trimestral Fit', 120.00, 3, 10.00, 'Musculação + Funcional com até 10% de desconto fidelidade'),
('Semestral Performance', 110.00, 6, 20.00, 'Musculação, Funcional, Spinning e Muay Thai com até 20% de desconto'),
('Anual Black Total', 100.00, 12, 30.00, 'Acesso irrestrito a todas as 6 modalidades da academia com até 30% de desconto');

-- ============================================================================
-- 4. PLANO_MODALIDADE (Relacionamento N:N - Musculação em todos; Anual em todas)
-- ============================================================================
INSERT INTO plano_modalidade (id_plano, id_modalidade) VALUES
-- Plano 1 (Mensal): Musculação
(1, 1),
-- Plano 2 (Trimestral): Musculação, Funcional
(2, 1), (2, 2),
-- Plano 3 (Semestral): Musculação, Funcional, Spinning, Muay Thai
(3, 1), (3, 2), (3, 4), (3, 6),
-- Plano 4 (Anual): Todas as 6 modalidades
(4, 1), (4, 2), (4, 3), (4, 4), (4, 5), (4, 6);

-- ============================================================================
-- 5. ALUNOS (8 alunos cobrindo todos os cenários de negócio)
-- ============================================================================
INSERT INTO aluno (nome, cpf, email, telefone, data_nascimento, data_cadastro, status) VALUES
('Mariana Costa Almeida', '55566677701', 'mariana.costa@email.com', '71991010001', '1998-04-12', CURRENT_DATE - INTERVAL '180 days', 'ATIVO'),
('Lucas Oliveira Santos', '55566677702', 'lucas.oliveira@email.com', '71991010002', '1995-09-23', CURRENT_DATE - INTERVAL '90 days', 'ATIVO'),
('Gabriel Nogueira Dias', '55566677703', 'gabriel.dias@email.com', '71991010003', '2000-02-18', CURRENT_DATE - INTERVAL '60 days', 'ATIVO'),
('Camila Ferreira Lima', '55566677704', 'camila.lima@email.com', '71991010004', '1993-11-05', CURRENT_DATE - INTERVAL '120 days', 'ATIVO'),
('Pedro Henrique Silva', '55566677705', 'pedro.silva@email.com', '71991010005', '1999-07-29', CURRENT_DATE - INTERVAL '10 days', 'ATIVO'),
('Beatriz Santana Rocha', '55566677706', 'beatriz.rocha@email.com', '71991010006', '2001-01-30', CURRENT_DATE - INTERVAL '200 days', 'INATIVO'),
('Thiago Barbosa Melo', '55566677707', 'thiago.melo@email.com', '71991010007', '1990-06-14', CURRENT_DATE - INTERVAL '30 days', 'ATIVO'),
('Larissa Azevedo Cunha', '55566677708', 'larissa.cunha@email.com', '71991010008', '1997-12-03', CURRENT_DATE - INTERVAL '5 days', 'ATIVO');

-- ============================================================================
-- 6. MATRÍCULAS E PARCELAS AUTOMÁTICAS (RN02, RN03, RN06 via Procedure)
-- ============================================================================

-- ID 1: Mariana Costa - Plano Anual (12 parcelas) com 25% de desconto -> Em dia (Catraca LIBERADA)
CALL sp_realizar_matricula(1, 4, 25.00, (CURRENT_DATE - INTERVAL '2 months')::DATE);
UPDATE pagamento
   SET status = 'PAGO', data_pagamento = data_vencimento, valor_pago = valor, forma_pagamento = 'PIX'
 WHERE id_matricula = 1 AND numero_parcela IN (1, 2, 3);

-- ID 2: Lucas Oliveira - Plano Semestral (6 parcelas) com 15% de desconto -> Parcela 2 vencida há 12 dias (Catraca BLOQUEADA + Multa/Juros RN04)
CALL sp_realizar_matricula(2, 3, 15.00, (CURRENT_DATE - INTERVAL '42 days')::DATE);
UPDATE pagamento
   SET status = 'PAGO', data_pagamento = data_vencimento, valor_pago = valor, forma_pagamento = 'CARTAO_CREDITO'
 WHERE id_matricula = 2 AND numero_parcela = 1;
UPDATE pagamento
   SET status = 'ATRASADO'
 WHERE id_matricula = 2 AND numero_parcela = 2;

-- ID 3: Gabriel Nogueira - Plano Trimestral (3 parcelas) com 10% de desconto -> Parcela vencida há 2 dias (Dentro da tolerância de 5 dias -> Catraca LIBERADA)
CALL sp_realizar_matricula(3, 2, 10.00, (CURRENT_DATE - INTERVAL '32 days')::DATE);
UPDATE pagamento
   SET status = 'PAGO', data_pagamento = data_vencimento, valor_pago = valor, forma_pagamento = 'CARTAO_DEBITO'
 WHERE id_matricula = 3 AND numero_parcela = 1;

-- ID 4: Camila Ferreira - Plano Anual (12 parcelas) com 30% (desconto máximo) -> Em dia
CALL sp_realizar_matricula(4, 4, 30.00, (CURRENT_DATE - INTERVAL '1 month')::DATE);
UPDATE pagamento
   SET status = 'PAGO', data_pagamento = CURRENT_DATE - INTERVAL '28 days', valor_pago = valor, forma_pagamento = 'PIX'
 WHERE id_matricula = 4 AND numero_parcela IN (1, 2);

-- ID 5: Pedro Henrique - Plano Mensal (1 parcela) sem desconto -> Pago hoje (compõe receita do mês no Dashboard)
CALL sp_realizar_matricula(5, 1, 0.00, CURRENT_DATE);
UPDATE pagamento
   SET status = 'PAGO', data_pagamento = CURRENT_DATE, valor_pago = valor, forma_pagamento = 'DINHEIRO'
 WHERE id_matricula = 5 AND numero_parcela = 1;

-- ID 7: Thiago Barbosa - Plano Trimestral com parcela vencida há 20 dias (Inadimplente grave para demonstrar juros acumulados)
CALL sp_realizar_matricula(7, 2, 5.00, (CURRENT_DATE - INTERVAL '50 days')::DATE);
UPDATE pagamento
   SET status = 'PAGO', data_pagamento = data_vencimento, valor_pago = valor, forma_pagamento = 'BOLETO'
 WHERE id_matricula = 7 AND numero_parcela = 1;
UPDATE pagamento
   SET status = 'ATRASADO'
 WHERE id_matricula = 7 AND numero_parcela = 2;

-- Nota:
-- - Aluna ID 6 (Beatriz Santana) está INATIVA (ideal para testar bloqueio da RN02 ao tentar matricular).
-- - Aluna ID 8 (Larissa Azevedo) está ATIVA, mas SEM matrícula (ideal para criar nova matrícula ao vivo na apresentação ou testar bloqueio na catraca).

-- ============================================================================
-- 7. LOGS INICIAIS DE ACESSO NA CATRACA (Para popular o Dashboard e Histórico)
-- ============================================================================
DO $$
DECLARE
    v_lib BOOLEAN;
    v_mot VARCHAR(120);
BEGIN
    CALL sp_registrar_acesso(1, v_lib, v_mot); -- Mariana: Liberado
    CALL sp_registrar_acesso(4, v_lib, v_mot); -- Camila: Liberado
    CALL sp_registrar_acesso(2, v_lib, v_mot); -- Lucas: Bloqueado (> 5 dias atraso)
    CALL sp_registrar_acesso(5, v_lib, v_mot); -- Pedro: Liberado
    CALL sp_registrar_acesso(8, v_lib, v_mot); -- Larissa: Bloqueado (sem matrícula)
END $$;
