# Banco de Dados

**Descrição**: um banco de dados é um repositório — físico ou virtual — para armazenar, organizar, consultar e gerenciar dados de forma estruturada e indexada.   

    + Relacional: organiza os dados em tabelas (relações) compostas por linhas (tuplas) e colunas (atributos), com esquema definido e foco em integridade e relacionamentos entre tabelas (ex.: MySQL, PostgreSQL).   
    
    + Não relacional (NoSQL): dispensa tabelas e esquemas rígidos, usando formatos flexíveis como documentos (ex.: MongoDB), chave-valor (ex.: Redis, DynamoDB) ou grafos (ex.: Neo4j), favorecendo escalabilidade e grandes volumes de dados.   


## Banco de Dados Relacional

Um banco de dados relacional organiza os dados em uma ou mais tabelas de colunas e linhas. Ele é chamado de "relacional" porque estabelece relações específicas e predefinidas entre essas tabelas. A ideia principal é dividir informações complexas em partes menores e gerenciáveis, evitando a necessidade de armazenar as mesmas informações várias vezes.

**Modelagem ER**: 

    + Entidade: objeto do mundo real com existência própria (forte) ou dependente de outra (fraca, identificada pela chave
    da entidade forte + chave parcial).

    + Atributos (simples, compostos, monovalorados, multivalorados, derivados, chave)

    + Relacionamentos e cardinalidades (1:1, 1:N, N:M - participação total ou parcial. Grau: binário, ternário. Autorelacionamento)

    + Generalização e Especialização (total, parcial e disjunta/sobreposta):

    + Mapeamento para o modelo relacional: entidade → tabela; 1:N → chave estrangeira no lado N; N:M → tabela
    associativa com as chaves das duas entidades; multivalorado → tabela própria. 

    + Chaves (superchave, candidata, primária, estrangeira, alternativa): 

        - Chave Primária: é uma coluna com valor que serve como identificador único para cada registro.

        - Chave Primária Composta: consiste em duas colunas com valores identificadores únicos para cada registro.

        - Super Chave: embora semelhante às chaves primárias compostas, consistem em mais colunas do que o necessário pra identificar registros de forma exclusiva.

        - Chave Candidata: é uma coluna que reúne as características de chave-primária, mas não recebeu esse status.

        - Chave Estrangeira: é uma referência numa tabela a uma chave-primária em outra tabela. Servem para estabelecer associação entre tabelas.


**Normalização**: é o processo de organização e validação do modelo lógico para eliminar redundâncias, evitar anomalias e garantir a integridade dos dados. A normalização de banco de dados é um processo usado no design de banco de dados para organizar os dados de maneira eficiente. Ela pode ajudar a reduzir a redundância de dados (dados duplicados) e melhorar a integridade de dados (precisão e consistência dos dados). É como organizar um arquivo bagunçado: em vez de ter as mesmas informações em vários lugares, você coloca cada informação em um só lugar e usa um sistema de referências cruzadas para conectá-las.

    + Dependência funcional (X -> Y): o valor de X determina univocamente o de Y.

    + 1ª Forma Nornal (1FN - a base estrutural): exige que a tabela possua uma chave primária e que todos os seus atributos contenham apenas valores atômicos (indivisíveis). Não são permitidos atributos compostos (como um campo único de "Endereço" que deveria ser quebrado em Logradouro, Número, CEP, etc.) nem atributos multivalorados ou tabelas aninhadas (como listas de telefones na mesma célula).

        - Regra: cada coluna precisa ter um nome exclusivo, e cada célula precisa conter apenas um valor único e indivisível.

        - O que ele resolve: não é possível colocar uma lista de itens em uma única célula. Por exemplo, em uma tabela "Pedidos", você não pode listar "Leite, Ovos, Pão" em uma célula na coluna "Produtos pedidos". Em vez disso, cada produto precisa ter sua própria linha, o que garante que os dados sejam pesquisáveis e gerenciáveis.

    + 2ª Forma Normal (2FN - eliminação de dependências parciais): a regra da 2FN só se aplica se a tabela usa uma chave composta, ou seja, uma chave primária formada por duas ou mais colunas combinadas (como um ID do pedido mais um ID do produto).

        - Regra: uma tabela já precisa estar na 1FN e todas as colunas não chave precisam depender da chave composta inteira, não apenas de parte dela.

        - O que resolve: você só deve armazenar dados onde eles pertencem. Se você tem uma tabela em que a chave é (OrderID, ProductID), uma coluna como Product Price não deve estar nela porque o preço depende apenas do ProductID, não do OrderID. A solução é mover o ProductID e o Product Price para uma tabela de produtos separada, em que o ProductID é a única chave primária. Isso evita que o preço do produto seja repetido desnecessariamente em todos os pedidos que contêm esse produto.

    + 3ª Forma Normal (3FN - eliminação de dependências transitivas): a tabela deve estar na 2FN e não pode conter dependências funcionais transitivas. Nenhum atributo não-chave pode depender de outro atributo não-chave; todos devem depender diretamente e exclusivamente da chave primária.

        - Regra: uma tabela precisa estar na 2FN e as colunas não principais precisam depender apenas da chave primária, não de outras colunas não principais.

        - O que ela resolve: evitar que um dado não chave determine o valor de outro dado não chave. Considere uma tabela "Employees" que armazena um ID de escritório (uma coluna não chave) e o local do escritório (outra coluna não chave). O local do escritório é determinado pelo ID do escritório, não pelo ID do funcionário (a chave primária da tabela). Esse link indireto é uma dependência transitiva. Para corrigir isso, você cria uma nova tabela "Offices" contendo apenas o ID do escritório e a localização do escritório e, em seguida, vincula as duas tabelas usando o ID do escritório. Isso garante que você só precise atualizar a localização do escritório em um lugar se ela mudar.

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


## Banco de Dados NoSQL




## Referências

1. [Google Cloud - Normalização](https://cloud.google.com/discover/what-is-database-normalization?hl=pt-BR);
2. [IBM - Normalização](https://www.ibm.com/think/topics/database-normalization);
3. []();
4. []();
5. []();
6. []();
7. []();
