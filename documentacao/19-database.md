# Banco de Dados


## SQL

**Modelagem ER**: 

    + Entidade: objeto do mundo real com existência própria (forte) ou dependente de outra (fraca, identificada pela chave
    da entidade forte + chave parcial).

    + Atributos (simples, compostos, monovalorados, multivalorados, derivados, chave)

    + Relacionamentos e cardinalidades (1:1, 1:N, N:M - participação total ou parcial. Grau: binário, ternário. Autorelacionamento)

    + Generalização e Especialização (total, parcial e disjunta/sobreposta):

    + Mapeamento para o modelo relacional: entidade → tabela; 1:N → chave estrangeira no lado N; N:M → tabela
    associativa com as chaves das duas entidades; multivalorado → tabela própria. 

    + Chaves (superchave, candidata, primária, estrangeira, alternativa): 


**Normalização**: é o processo de organização e validação do modelo lógico para eliminar redundâncias, evitar anomalias e garantir a integridade dos dados. 

    + Dependência funcional (X -> Y): o valor de X determina univocamente o de Y.

    + 1ª Forma Nornal (1FN): exige que a tabela possua uma chave primária e que todos os seus atributos contenham apenas valores atômicos (indivisíveis). Não são permitidos atributos compostos (como um campo único de "Endereço" que deveria ser quebrado em Logradouro, Número, CEP, etc.) nem atributos multivalorados ou tabelas aninhadas (como listas de telefones na mesma célula).

    + 2ª Forma Normal (2FN): 

    + 3ª Forma Normal (3FN): a tabela deve estar na 2FN e não pode conter dependências funcionais transitivas. Nenhum atributo não-chave pode depender de outro atributo não-chave; todos devem depender diretamente e exclusivamente da chave primária.

    + FNBC: é uma versão mais rigorosa da 3FN, aplicada quando uma tabela possui múltiplas chaves candidatas compostas que se sobrepõem (compartilham atributos).

    + 4ª Forma Normal (4FN): 

    + 5ª Forma Normal (5FN): 
    
    + Desnormalização: introduz redundância controlada para desempenho (consultas analíticas, data warehouse). É o processo intencional de reintroduzir redundâncias controladas ou agrupar tabelas previamente normalizadas. É utilizada na fase de projeto físico para otimizar o desempenho de leitura em consultas analíticas pesadas, reduzindo a quantidade de operações de JOIN necessárias quando o custo de junção supera o benefício da economia de armazenamento.


**SQL (DDL, DML, DCL, TCL)**:

    + DDL (definição): Create, Alter, Drop, Truncate, Rename.
    + DML (manipulação): Select (às vezes classificado como DQL), Insert, Update, Delete, Merge.
    + DCL (controle): Grant, Revoke.
    + TCL (transação): Commit, Rollback, Savepoint, Set transaction.

    + Restrições (primary key, foreign key - com on delete cascade / set null / restrict, unique, not null, check, default):
    + Ordem lógica de execução do select: from/join -> where -> group by -> having -> select -> distinct -> order by -> limit/fetch.
    + Where x Having: Where filtra linhas antes do agrupamento (não aceita funções de agregação); Having filtra grupos depois (aceita count, sum, avg).
    + Agregação: count(*) conta linhas (inclusive com nulos); count(coluna) ignora null; Sum, avg, min e max ignoram nulos.
    + Null: comparar com is null / is not null (nunca = null); Coalesce retorna o primeiro não nulo.

    + Inner join: só linhas com correspondência nas duas tabelas.
    + Left (outer) join: todas da esquerda + correspondentes da direita (null quando não há).
    + Right join: todas da direita.
    + Full outer join: todas de ambas.
    + Cross join: produto cartesiano.
    + Self join: tabela com ela mesma (aliases).

    + Subconsultas: com in, exists (verdadeiro se a subconsulta retorna ao menos uma linha), any/all.
    + Operadores de conjunto: Union (elimina duplicatas), Union All (mantém), Intersect, Except (minus no Oracle). 
    + Visões (view), Índices (aceleram buscas; B-tree é o padrão; custo nas escritas), Sequences, Triggers (before / after, por linha ou instrução) e Stored Procedures / Functions.
    + Funções de janela: row_number(), rank(), dense_rank(), sum() over (partition by ... order by ...) - calculam sobre um conjunto de linhas sem agrupá-las.


**Transações e Concorrência**:

    + Propriedades ACID: Atomicidade (tudo ou nada), Consistência (de um estado válido para outro, respeitando restrições), Isolamento (transações concorrentes não interferem indevidamente) e Durabilidade (efeitos confirmados persistem, mesmo com falhas - log/wal).

![Níveis de Isolamento](./imgs/database-acid-nivel-isolamento.png);

    + Padrões: PostgreSQL e Oracle usam Read Committed por padrão e implementam MVCC (controle de concorrência multiversão: leitores não bloqueiam escritores). No PostgreSQL, Read Uncommitted se composta como Read Committed. 

    + Bloqueios: compartilhado (leitura) e exclusivo (escrita); Protocolo de bloqueio em duas fases (2PL) garante serializabilidade; Deadlock detectado pelo SGBD, que aborta uma das transações. 

    + Recuperação: log de transações, checkpoints, redo/undo.


**PL/SQL**: 

    + PL/SQL (Oracle): linguagem procedural que estende o SQL. Bloclo: Declare (opcional) -> Begin -> Exception (opcional) -> End. Recursos: variáveis com %type e %rowtype, cursores (explícitos com Open/Fetch/Close ou laço For), procedures, functions (retornam valor), packages (especificação + corpo), triggers, exceções predefinidas (no_data_found, too_many_rows, zero_divide) e raise_application_error.


**PostgreSQL**:

    + PostgreSQL: SGBD objeto-relacional livre, com MVCC, Wal, tipos avançados (JsonB, arrays, UUID), PL/pgSQL, extensões, replicação por streaming e lógica; Ferramentas psql, pg_dump / pg_restore (backup lógico) e pg_basebackup (físico); Vacuum remove tuplas mortas geradas pelo MVCC (e Analyze atualiza estatísticas); Explain (Analyze) mostra o plano de execução. É o banco padrão da PDPJ-Br. 


**Oracle**: 

    + Oracle Database: instância (memória SGA / PGA + processos) x banco (arquivos de dados, redo logs, control files); tablespaces, Rman para backup; Data Guard para alta disponibilidade / DR; Rac (cluster); Sequences e Dual; Paginação com Rownum ou Fetch First n Rows Only.


**H2**: 

    + H2 Database: banco Java leve, com modo em memória e embarcado, muito usado em testes automatizados e desenvolvimento (ex.: testes de integração com Spring Boot), com modos de compatibilidade (PostgreSQL, Oracle) e console web.


## NoSQL


