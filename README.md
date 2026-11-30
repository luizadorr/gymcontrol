# Gym Control — Modelagem de Banco de Dados e Arquitetura Backend

Sistema de gestão financeira e operacional de academias desenvolvido para a disciplina de **Banco de Dados**. Este documento detalha a modelagem relacional (MER conceitual, mapeamento lógico, DDL e rotinas armazenadas em PostgreSQL) e a arquitetura da API REST em Java com Spring Boot que orquestra as regras de negócio.

---

## 1. Stack Tecnológica

| Camada | Tecnologia | Função no Projeto |
| :--- | :--- | :--- |
| **SGBD** | PostgreSQL 16 (`alpine`) | Persistência relacional, integridade referencial, constraints, functions e stored procedures |
| **Backend** | Java 21 + Spring Boot 3.4 | API RESTful, mapeamento JPA, invocação de rotinas SQL e tratamento de exceções do banco |
| **Geração de PDF** | OpenPDF (`com.github.librepdf`) | Exportação de relatórios financeiros com valores atualizados pelo banco |
| **Infraestrutura** | Docker & Docker Compose | Orquestração isolada de banco de dados, API e servidor web |

---

## 2. Modelagem do Banco de Dados

<img width="1082" height="675" alt="PostgreSQL@localhost - gym_control - public" src="https://github.com/user-attachments/assets/5df65e6a-0dea-4c55-9531-14ccfd70bf28" />


O banco de dados **`gym_control`** é composto por **9 tabelas** no total (7 entidades principais, 1 tabela associativa para resolução de relacionamento $N:N$ e 1 tabela de controle de autenticação administrativa).

### 2.1. Entidades e Atributos (Modelo Lógico Relacional)

1. **`aluno`** — Cadastro dos clientes da academia.
   - `id_aluno` (`SERIAL`, PK)
   - `nome` (`VARCHAR(100)`, NOT NULL)
   - `cpf` (`CHAR(11)`, NOT NULL, UNIQUE)
   - `email` (`VARCHAR(100)`, NOT NULL, UNIQUE)
   - `telefone` (`VARCHAR(15)`)
   - `data_nascimento` (`DATE`, NOT NULL)
   - `data_cadastro` (`DATE`, NOT NULL, DEFAULT `CURRENT_DATE`)
   - `status` (`VARCHAR(10)`, CHECK IN `('ATIVO', 'INATIVO')`, DEFAULT `'ATIVO'`)

2. **`plano`** — Pacotes comerciais oferecidos pela academia.
   - `id_plano` (`SERIAL`, PK)
   - `nome` (`VARCHAR(60)`, NOT NULL, UNIQUE)
   - `valor_mensal` (`NUMERIC(10,2)`, NOT NULL, CHECK `> 0`)
   - `duracao_meses` (`INT`, NOT NULL, CHECK IN `(1, 3, 6, 12)`)
   - `desconto_maximo` (`NUMERIC(5,2)`, NOT NULL, CHECK vinculado à duração)
   - `descricao` (`VARCHAR(255)`)

3. **`instrutor`** — Profissionais de Educação Física responsáveis pelas modalidades.
   - `id_instrutor` (`SERIAL`, PK)
   - `nome` (`VARCHAR(100)`, NOT NULL)
   - `cpf` (`CHAR(11)`, NOT NULL, UNIQUE)
   - `cref` (`VARCHAR(20)`, NOT NULL, UNIQUE)
   - `especialidade` (`VARCHAR(60)`, NOT NULL)
   - `salario` (`NUMERIC(10,2)`, NOT NULL, CHECK `> 0`)
   - `data_admissao` (`DATE`, NOT NULL, DEFAULT `CURRENT_DATE`)

4. **`modalidade`** — Atividades físicas disponíveis (Musculação, Funcional, Cross, Spinning, Pilates, Muay Thai).
   - `id_modalidade` (`SERIAL`, PK)
   - `nome` (`VARCHAR(60)`, NOT NULL, UNIQUE)
   - `descricao` (`VARCHAR(255)`)
   - `id_instrutor` (`INT`, NOT NULL, FK $\rightarrow$ `instrutor(id_instrutor)` `ON DELETE RESTRICT`)

5. **`plano_modalidade`** — Tabela associativa que resolve o relacionamento $N:N$ entre `plano` e `modalidade`.
   - `id_plano` (`INT`, PK/FK $\rightarrow$ `plano(id_plano)` `ON DELETE CASCADE`)
   - `id_modalidade` (`INT`, PK/FK $\rightarrow$ `modalidade(id_modalidade)` `ON DELETE CASCADE`)

6. **`matricula`** — Entidade associativa com atributos próprios que formaliza o contrato entre `aluno` e `plano`.
   - `id_matricula` (`SERIAL`, PK)
   - `id_aluno` (`INT`, NOT NULL, FK $\rightarrow$ `aluno(id_aluno)` `ON DELETE RESTRICT`)
   - `id_plano` (`INT`, NOT NULL, FK $\rightarrow$ `plano(id_plano)` `ON DELETE RESTRICT`)
   - `data_inicio` (`DATE`, NOT NULL, DEFAULT `CURRENT_DATE`)
   - `data_fim` (`DATE`, NOT NULL)
   - `valor_mensal_contratado` (`NUMERIC(10,2)`, NOT NULL)
   - `desconto_percentual` (`NUMERIC(5,2)`, NOT NULL, CHECK `0` a `30`)
   - `status` (`VARCHAR(15)`, CHECK IN `('ATIVA', 'ENCERRADA', 'CANCELADA')`, DEFAULT `'ATIVA'`)

7. **`pagamento`** — Parcelas financeiras vinculadas a uma matrícula.
   - `id_pagamento` (`SERIAL`, PK)
   - `id_matricula` (`INT`, NOT NULL, FK $\rightarrow$ `matricula(id_matricula)` `ON DELETE RESTRICT`)
   - `numero_parcela` (`INT`, NOT NULL)
   - `data_vencimento` (`DATE`, NOT NULL)
   - `valor` (`NUMERIC(10,2)`, NOT NULL)
   - `data_pagamento` (`DATE`)
   - `valor_pago` (`NUMERIC(10,2)`)
   - `forma_pagamento` (`VARCHAR(20)`, CHECK IN `('PIX', 'CARTAO_CREDITO', 'CARTAO_DEBITO', 'DINHEIRO', 'BOLETO')`)
   - `status` (`VARCHAR(15)`, CHECK IN `('PENDENTE', 'PAGO', 'ATRASADO', 'CANCELADO')`, DEFAULT `'PENDENTE'`)

8. **`acesso`** — Log de auditoria da catraca eletrônica.
   - `id_acesso` (`SERIAL`, PK)
   - `id_aluno` (`INT`, NOT NULL, FK $\rightarrow$ `aluno(id_aluno)` `ON DELETE RESTRICT`)
   - `data_hora` (`TIMESTAMP`, NOT NULL, DEFAULT `CURRENT_TIMESTAMP`)
   - `liberado` (`BOOLEAN`, NOT NULL)
   - `motivo` (`VARCHAR(120)`, NOT NULL)

9. **`usuario`** — Credenciais administrativas de acesso ao sistema.
   - `id_usuario` (`SERIAL`, PK)
   - `nome` (`VARCHAR(100)`, NOT NULL)
   - `login` (`VARCHAR(50)`, NOT NULL, UNIQUE)
   - `senha` (`VARCHAR(100)`, NOT NULL)
   - `perfil` (`VARCHAR(20)`, NOT NULL, DEFAULT `'ADMIN'`)

---

### 2.2. Diagrama de Relacionamentos e Cardinalidades

```text
+-------------+       1 : N       +-------------+       N : 1       +-------------+
|   ALUNO     |------------------>|  MATRICULA  |<------------------|    PLANO    |
+-------------+                   +-------------+                   +-------------+
       |                                 |                                 |
       | 1 : N                           | 1 : N                           | N : N
       v                                 v                                 v
+-------------+                   +-------------+                 +------------------+
|   ACESSO    |                   |  PAGAMENTO  |                 | plano_modalidade |
+-------------+                   +-------------+                 +------------------+
                                                                           |
                                                                           | N : 1
                                                                           v
+-------------+       1 : N       +-------------+                          |
|  INSTRUTOR  |------------------>| MODALIDADE  |<-------------------------+
+-------------+                   +-------------+
```

---

## 3. Regras de Negócio Implementadas no PostgreSQL (RN01 a RN06)

Para garantir a integridade dos dados independentemente da aplicação cliente, todas as 6 regras de negócio foram implementadas diretamente no SGBD através de `Stored Procedures`, `Functions` e `Constraints`:

| Código | Regra de Negócio | Implementação no Banco | Comportamento |
| :--- | :--- | :--- | :--- |
| **RN01** | **Catraca Inteligente** | `PROCEDURE sp_registrar_acesso(p_id_aluno, OUT p_liberado, OUT p_motivo)` | Verifica se o aluno possui matrícula `ATIVA` e se não há parcelas (`PENDENTE`/`ATRASADO`) vencidas há mais de 5 dias ($\text{CURRENT\_DATE} - \text{data\_vencimento} > 5$). Bloqueia ou libera a entrada e sempre grava o log na tabela `acesso`. |
| **RN02** | **Matrícula Única** | `PROCEDURE sp_realizar_matricula(...)` | Impede a criação de matrícula se o aluno estiver com status `INATIVO` ou se já existir outra matrícula com status `ATIVA` para o mesmo `id_aluno`. |
| **RN03** | **Desconto por Fidelidade** | `CHECK` na tabela `plano` + validação na `sp_realizar_matricula` | Limita o desconto conforme a duração do contrato: Mensal ($1\text{ mês}$) = $0\%$, Trimestral ($3\text{ meses}$) $\le 10\%$, Semestral ($6\text{ meses}$) $\le 20\%$ e Anual ($12\text{ meses}$) $\le 30\%$. |
| **RN04** | **Encargos por Atraso** | `FUNCTION fn_valor_atualizado(p_id_pagamento)` | Para parcelas não pagas após o vencimento, calcula multa fixa de $2\%$ mais juros simples de $0,033\%$ ao dia ($\approx 1\%$ ao mês): $\text{Valor} + (\text{Valor} \times 0,02) + (\text{Valor} \times 0,00033 \times \text{dias\_atraso})$. |
| **RN05** | **Histórico Preservado** | `ON DELETE RESTRICT` nas FKs de `matricula`, `pagamento` e `acesso` | Impede a exclusão física (`DELETE`) de alunos que possuam histórico financeiro ou operacional, exigindo a inativação lógica (`status = 'INATIVO'`). |
| **RN06** | **Cobrança Automática** | `PROCEDURE sp_realizar_matricula(...)` | Ao efetivar a matrícula, um laço `FOR 1..duracao_meses` insere automaticamente $N$ parcelas mensais na tabela `pagamento` com o valor contratado já com desconto aplicado. |

---

## 4. Arquitetura do Backend (Java 21 + Spring Boot)

O backend atua como camada de exposição REST, delegando as regras críticas ao PostgreSQL e traduzindo exceções SQL em respostas HTTP semânticas.

### 4.1. Estrutura de Pacotes (`backend/src/main/java/com/gymcontrol`)

```text
com.gymcontrol
├── config/
│   ├── CorsConfig.java               # Liberação de origem para o frontend Angular
│   └── GlobalExceptionHandler.java   # Interceptação de SQLException (RN01-03) e DataIntegrityViolationException (RN05)
├── controller/
│   ├── AuthController.java           # Autenticação administrativa (/api/auth/login)
│   ├── DashboardController.java      # Agregação de KPIs financeiros e últimos acessos
│   ├── AlunoController.java          # CRUD de alunos, inativação lógica e bloqueio de exclusão
│   ├── MatriculaController.java      # Listagem, encerramento e chamada a sp_realizar_matricula
│   ├── PagamentoController.java      # Listagem com fn_valor_atualizado, baixa e geração de PDF
│   ├── AcessoController.java         # Histórico e acionamento da catraca (sp_registrar_acesso)
│   ├── PlanoController.java          # Gestão de planos e modalidades vinculadas
│   ├── ModalidadeController.java     # Gestão de modalidades esportivas
│   └── InstrutorController.java      # Gestão de instrutores e CREF
├── dto/                              # Objetos de transferência (MatriculaRequest, PagamentoResponse, AcessoResponse, etc.)
├── model/                            # Entidades JPA mapeadas para as tabelas do PostgreSQL
└── repository/                       # Interfaces Spring Data JPA + queries nativas para functions
```

### 4.2. Mapeamento de Exceções do Banco (`GlobalExceptionHandler`)

- **`DataIntegrityViolationException` $\rightarrow$ `HTTP 409 Conflict`:** Captura violações de chave estrangeira (`violates foreign key constraint` — **RN05**) quando há tentativa de exclusão física de aluno com histórico, retornando mensagem orientando a inativação.
- **`SQLException` $\rightarrow$ `HTTP 400 Bad Request`:** Extrai a mensagem limpa disparada pelo `RAISE EXCEPTION` das procedures `sp_realizar_matricula` e `sp_registrar_acesso`, exibindo diretamente ao usuário o motivo da recusa (ex.: aluno inativo, matrícula ativa duplicada ou desconto acima do teto do plano).

---

## 5. Catálogo de Endpoints da API REST

### Autenticação & Dashboard
| Método | Rota | Descrição | Rotina / Regra Acionada |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Valida credenciais (`login`, `senha`) e retorna dados da sessão | Consulta tabela `usuario` |
| `GET` | `/api/dashboard` | Retorna alunos ativos, matrículas ativas, receita do mês, inadimplentes ($>5\text{ dias}$) e últimos 30 acessos | Agregação relacional |

### Operação & Regras de Negócio
| Método | Rota | Descrição | Rotina / Regra Acionada |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/acessos/registrar/{idAluno}` | Simula passagem na catraca via `CallableStatement` lendo parâmetros `OUT` | `CALL sp_registrar_acesso` (**RN01**) |
| `GET` | `/api/acessos` | Lista os 50 registros mais recentes da catraca | Tabela `acesso` |
| `POST` | `/api/matriculas` | Cria contrato e gera parcelas mensais automaticamente | `CALL sp_realizar_matricula` (**RN02, RN03, RN06**) |
| `PATCH` | `/api/matriculas/{id}/encerrar` | Encerra uma matrícula vigente | Atualiza `status = 'ENCERRADA'` |
| `GET` | `/api/pagamentos` | Lista parcelas acompanhadas do valor atualizado com multa e juros | `SELECT fn_valor_atualizado(id)` (**RN04**) |
| `PATCH` | `/api/pagamentos/{id}/pagar` | Liquida a parcela registrando `valor_pago` atualizado e `forma_pagamento` | `SELECT fn_valor_atualizado(id)` (**RN04**) |
| `GET` | `/api/pagamentos/relatorio-pdf` | Gera e baixa relatório financeiro em PDF (`?mes=YYYY-MM&idAluno=ID`) | `fn_valor_atualizado` + OpenPDF |

### Cadastros Base
| Método | Rota | Descrição | Rotina / Regra Acionada |
| :--- | :--- | :--- | :--- |
| `GET` / `POST` / `PUT` | `/api/alunos` | Consulta, cadastro e atualização de alunos | Tabela `aluno` |
| `PATCH` | `/api/alunos/{id}/status` | Alterna status entre `ATIVO` e `INATIVO` | **RN05** (alternativa à exclusão) |
| `DELETE` | `/api/alunos/{id}` | Exclui aluno sem histórico ou retorna `409 Conflict` se houver vínculos | `ON DELETE RESTRICT` (**RN05**) |
| `GET` / `POST` | `/api/planos` | Lista e cadastra planos com vínculo $N:N$ de modalidades | `plano` + `plano_modalidade` |
| `GET` / `POST` | `/api/modalidades` | Lista e cadastra modalidades vinculadas a um instrutor | `modalidade` |
| `GET` / `POST` | `/api/instrutores` | Lista e cadastra instrutores com validação de CPF e CREF únicos | `instrutor` |

---


### Credenciais Padrão e Portas
- **Frontend Angular:** `http://localhost:4200` (Usuário: `admin` | Senha: `123456`)
- **API Spring Boot:** `http://localhost:8080/api/dashboard`
- **PostgreSQL 16:** `localhost:5432` (Banco: `gym_control` | Usuário: `gym_admin` | Senha: `gym_password`)
