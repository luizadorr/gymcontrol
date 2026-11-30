-- ==========================================================
-- GYM CONTROL - DDL, REGRAS DE NEGÓCIO E CARGA INICIAL
-- ==========================================================

-- 1. TABELAS
CREATE TABLE aluno (
    id_aluno SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf CHAR(11) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    telefone VARCHAR(15),
    data_nascimento DATE NOT NULL,
    data_cadastro DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR(10) NOT NULL DEFAULT 'ATIVO' CHECK (status IN ('ATIVO', 'INATIVO'))
);

CREATE TABLE plano (
    id_plano SERIAL PRIMARY KEY,
    nome VARCHAR(60) NOT NULL UNIQUE,
    valor_mensal NUMERIC(10,2) NOT NULL CHECK (valor_mensal > 0),
    duracao_meses INT NOT NULL CHECK (duracao_meses IN (1, 3, 6, 12)),
    desconto_maximo NUMERIC(5,2) NOT NULL CHECK (
        (duracao_meses = 1 AND desconto_maximo = 0) OR
        (duracao_meses = 3 AND desconto_maximo <= 10) OR
        (duracao_meses = 6 AND desconto_maximo <= 20) OR
        (duracao_meses = 12 AND desconto_maximo <= 30)
    ),
    descricao VARCHAR(255)
);

CREATE TABLE instrutor (
    id_instrutor SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf CHAR(11) NOT NULL UNIQUE,
    cref VARCHAR(20) NOT NULL UNIQUE,
    especialidade VARCHAR(60) NOT NULL,
    salario NUMERIC(10,2) NOT NULL CHECK (salario > 0),
    data_admissao DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE modalidade (
    id_modalidade SERIAL PRIMARY KEY,
    nome VARCHAR(60) NOT NULL UNIQUE,
    descricao VARCHAR(255),
    id_instrutor INT NOT NULL REFERENCES instrutor(id_instrutor) ON DELETE RESTRICT
);

CREATE TABLE plano_modalidade (
    id_plano INT NOT NULL REFERENCES plano(id_plano) ON DELETE CASCADE,
    id_modalidade INT NOT NULL REFERENCES modalidade(id_modalidade) ON DELETE CASCADE,
    PRIMARY KEY (id_plano, id_modalidade)
);

-- RN05: Histórico preservado (ON DELETE RESTRICT impede excluir aluno com matrícula)
CREATE TABLE matricula (
    id_matricula SERIAL PRIMARY KEY,
    id_aluno INT NOT NULL REFERENCES aluno(id_aluno) ON DELETE RESTRICT,
    id_plano INT NOT NULL REFERENCES plano(id_plano) ON DELETE RESTRICT,
    data_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
    data_fim DATE NOT NULL,
    valor_mensal_contratado NUMERIC(10,2) NOT NULL,
    desconto_percentual NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (desconto_percentual >= 0 AND desconto_percentual <= 30),
    status VARCHAR(15) NOT NULL DEFAULT 'ATIVA' CHECK (status IN ('ATIVA', 'ENCERRADA', 'CANCELADA'))
);

CREATE TABLE pagamento (
    id_pagamento SERIAL PRIMARY KEY,
    id_matricula INT NOT NULL REFERENCES matricula(id_matricula) ON DELETE RESTRICT,
    numero_parcela INT NOT NULL,
    data_vencimento DATE NOT NULL,
    valor NUMERIC(10,2) NOT NULL,
    data_pagamento DATE,
    valor_pago NUMERIC(10,2),
    forma_pagamento VARCHAR(20) CHECK (forma_pagamento IN ('PIX', 'CARTAO_CREDITO', 'CARTAO_DEBITO', 'DINHEIRO', 'BOLETO')),
    status VARCHAR(15) NOT NULL DEFAULT 'PENDENTE' CHECK (status IN ('PENDENTE', 'PAGO', 'ATRASADO', 'CANCELADO'))
);

CREATE TABLE acesso (
    id_acesso SERIAL PRIMARY KEY,
    id_aluno INT NOT NULL REFERENCES aluno(id_aluno) ON DELETE RESTRICT,
    data_hora TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    liberado BOOLEAN NOT NULL,
    motivo VARCHAR(120) NOT NULL
);

-- 2. RN04: ENCARGOS POR ATRASO (Multa 2% + Juros 0,033% ao dia)
CREATE OR REPLACE FUNCTION fn_valor_atualizado(p_id_pagamento INT)
RETURNS NUMERIC(10,2) AS $$
DECLARE
    v_valor NUMERIC(10,2);
    v_vencimento DATE;
    v_status VARCHAR(15);
    v_dias_atraso INT;
BEGIN
    SELECT valor, data_vencimento, status
      INTO v_valor, v_vencimento, v_status
      FROM pagamento
     WHERE id_pagamento = p_id_pagamento;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Pagamento % não encontrado', p_id_pagamento;
    END IF;

    IF v_status = 'PAGO' OR CURRENT_DATE <= v_vencimento THEN
        RETURN v_valor;
    END IF;

    v_dias_atraso := CURRENT_DATE - v_vencimento;
    RETURN ROUND(v_valor + (v_valor * 0.02) + (v_valor * 0.00033 * v_dias_atraso), 2);
END;
$$ LANGUAGE plpgsql;

-- 3. RN02, RN03 e RN06: MATRÍCULA ÚNICA, DESCONTO FIDELIDADE E GERAÇÃO DE PARCELAS
CREATE OR REPLACE PROCEDURE sp_realizar_matricula(
    p_id_aluno INT,
    p_id_plano INT,
    p_desconto_percentual NUMERIC(5,2),
    p_data_inicio DATE DEFAULT CURRENT_DATE
)
LANGUAGE plpgsql AS $$
DECLARE
    v_status_aluno VARCHAR(10);
    v_matriculas_ativas INT;
    v_valor_mensal NUMERIC(10,2);
    v_duracao INT;
    v_desconto_max NUMERIC(5,2);
    v_valor_contratado NUMERIC(10,2);
    v_id_matricula INT;
    i INT;
BEGIN
    SELECT status INTO v_status_aluno FROM aluno WHERE id_aluno = p_id_aluno;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Aluno não encontrado.';
    END IF;
    IF v_status_aluno <> 'ATIVO' THEN
        RAISE EXCEPTION 'RN02: Aluno INATIVO não pode realizar matrícula.';
    END IF;

    SELECT COUNT(*) INTO v_matriculas_ativas
      FROM matricula
     WHERE id_aluno = p_id_aluno AND status = 'ATIVA';
    IF v_matriculas_ativas > 0 THEN
        RAISE EXCEPTION 'RN02: O aluno já possui uma matrícula ATIVA.';
    END IF;

    SELECT valor_mensal, duracao_meses, desconto_maximo
      INTO v_valor_mensal, v_duracao, v_desconto_max
      FROM plano
     WHERE id_plano = p_id_plano;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Plano não encontrado.';
    END IF;

    IF p_desconto_percentual < 0 OR p_desconto_percentual > v_desconto_max THEN
        RAISE EXCEPTION 'RN03: Desconto de %%% excede o máximo permitido para este plano (%%%).', p_desconto_percentual, v_desconto_max;
    END IF;

    v_valor_contratado := ROUND(v_valor_mensal * (1 - (p_desconto_percentual / 100.0)), 2);

    INSERT INTO matricula (
        id_aluno, id_plano, data_inicio, data_fim,
        valor_mensal_contratado, desconto_percentual, status
    ) VALUES (
        p_id_aluno, p_id_plano, p_data_inicio, (p_data_inicio + (v_duracao || ' months')::INTERVAL)::DATE,
        v_valor_contratado, p_desconto_percentual, 'ATIVA'
    ) RETURNING id_matricula INTO v_id_matricula;

    -- RN06: Gera 1 parcela por mês de contrato
    FOR i IN 1..v_duracao LOOP
        INSERT INTO pagamento (
            id_matricula, numero_parcela, data_vencimento, valor, status
        ) VALUES (
            v_id_matricula, i, (p_data_inicio + ((i - 1) || ' months')::INTERVAL)::DATE,
            v_valor_contratado, 'PENDENTE'
        );
    END LOOP;
END;
$$;

-- 4. RN01: CATRACA INTELIGENTE
CREATE OR REPLACE PROCEDURE sp_registrar_acesso(
    p_id_aluno INT,
    OUT p_liberado BOOLEAN,
    OUT p_motivo VARCHAR(120)
)
LANGUAGE plpgsql AS $$
DECLARE
    v_id_matricula INT;
    v_parcelas_atrasadas INT;
BEGIN
    SELECT id_matricula INTO v_id_matricula
      FROM matricula
     WHERE id_aluno = p_id_aluno AND status = 'ATIVA'
     LIMIT 1;

    IF v_id_matricula IS NULL THEN
        p_liberado := FALSE;
        p_motivo := 'Acesso bloqueado: aluno sem matrícula ativa.';
    ELSE
        SELECT COUNT(*) INTO v_parcelas_atrasadas
          FROM pagamento
         WHERE id_matricula = v_id_matricula
           AND status IN ('PENDENTE', 'ATRASADO')
           AND (CURRENT_DATE - data_vencimento) > 5;

        IF v_parcelas_atrasadas > 0 THEN
            p_liberado := FALSE;
            p_motivo := 'Acesso bloqueado: parcela vencida há mais de 5 dias.';
        ELSE
            p_liberado := TRUE;
            p_motivo := 'Acesso liberado.';
        END IF;
    END IF;

    INSERT INTO acesso (id_aluno, data_hora, liberado, motivo)
    VALUES (p_id_aluno, CURRENT_TIMESTAMP, p_liberado, p_motivo);
END;
$$;

-- 5. DADOS INICIAIS (SEED)
INSERT INTO instrutor (nome, cpf, cref, especialidade, salario, data_admissao) VALUES
('Carlos Andrade', '11122233344', '012345-G/BA', 'Musculação', 3800.00, '2024-02-10'),
('Fernanda Lima', '22233344455', '054321-G/BA', 'Cross e Funcional', 4100.00, '2024-05-15'),
('Rafael Souza', '33344455566', '098765-G/BA', 'Pilates e Spinning', 3950.00, '2025-01-20');

INSERT INTO modalidade (nome, descricao, id_instrutor) VALUES
('Musculação', 'Treinamento resistido com pesos livres e máquinas', 1),
('Funcional', 'Treino dinâmico de força, mobilidade e condicionamento', 2),
('Cross', 'Treinamento de alta intensidade com exercícios variados', 2),
('Spinning', 'Ciclismo indoor de alta queima calórica', 3),
('Pilates', 'Fortalecimento de core, postura e flexibilidade', 3),
('Muay Thai', 'Arte marcial e condicionamento físico', 2);

INSERT INTO plano (nome, valor_mensal, duracao_meses, desconto_maximo, descricao) VALUES
('Mensal Básico', 120.00, 1, 0.00, 'Acesso à musculação sem fidelidade'),
('Trimestral Fit', 110.00, 3, 10.00, 'Musculação + Funcional com até 10% de desconto'),
('Semestral Plus', 100.00, 6, 20.00, 'Musculação, Funcional, Spinning e Muay Thai'),
('Anual Total', 95.00, 12, 30.00, 'Acesso irrestrito a todas as modalidades da academia');

-- Musculação em todos os planos; Anual inclui todas
INSERT INTO plano_modalidade (id_plano, id_modalidade) VALUES
(1, 1),
(2, 1), (2, 2),
(3, 1), (3, 2), (3, 4), (3, 6),
(4, 1), (4, 2), (4, 3), (4, 4), (4, 5), (4, 6);

CREATE TABLE IF NOT EXISTS usuario (
    id_usuario SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    login VARCHAR(50) NOT NULL UNIQUE,
    senha VARCHAR(100) NOT NULL,
    perfil VARCHAR(20) NOT NULL DEFAULT 'ADMIN'
);

INSERT INTO usuario (nome, login, senha, perfil)
VALUES ('Administrador Gym Control', 'admin', '123456', 'ADMIN')
ON CONFLICT (login) DO NOTHING;