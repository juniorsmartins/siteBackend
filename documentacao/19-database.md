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


**Normalização**:

    + 1FN: 
    + 2FN:
    + 3FN:
    + FNBC:
    + 4FN:
    + 5FN:
    + Dependência funcional X -> Y: o valor de X determina univocamente o de Y.
    + Desnormalização: introduz redundância controlada para desempenho (consultas analíticas, data warehouse).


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

    + ![Níveis de Isolamento](./imgs/database-acid-nivel-isolamento.png);


**PL/SQL**: 

**PostgreSQL**:

**Oracle**: 

**H2**: 



## NoSQL


