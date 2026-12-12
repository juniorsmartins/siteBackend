# APIs DE REDE

**Descrição**: projeto para desenvolver portal de notícias com serviços de inteligência artificial. Na primeira fase, será um monolito com funcionamento básico. Na segunda fase, será transformado em microsserviços com muitos serviços de IA.

## Conceitos

**APIs de Rede**: APIs (Application Programming Interface - Interface de Programação de Aplicações) dessa categoria são projetadas para aplicações que se comunicam por meio de uma rede de computadores. As interfaces mais comuns são as APIs web, que são fornecidas pelo servidor web e consumidas pelo navegador. Nesse caso, o navegador utiliza principalmente a API web do JavaScript para interagir com o servidor web.

**Estilo de API**: um paradigma que utiliza padrões, práticas e protocolos para projetar, implementar e expor APIs. Um estilo de API é formado por uma combinação de características (protocolos, restrições de design e etc). Exemplos de estilos de API: Rest/Restful, APIs de consulta (GraphQL), Feed da web (RSS e Atom), Chamada de Procedimento Remoto - RPC (gRPC), Callback (Webhooks), Bidirecional (Websocket e gRPC), API baseada em Broker (Apache ActiveMQ, Apache Kafka e RabbitMQ) e etc.

**Estilo Rest/Restful**: seguem seis restrições descritas na [tese de doutorado de Roy Fielding](https://oreil.ly/vNPXH), proposta no ano 2000. Embora muitas APIs se autodenominem Restful, na prática elas deixam de incluir links de hipermídia, que são um requisito do design de APIs Restful. 

**Modelos de monetização de API**: pagamento por uso (pay-per-use), assinatura, freemium, taxa por transação e divisão de receita.

**Ciclo de vida da API (SDLC)**: planejamento, design, implementação, aplicação de testes, documentação, implantação, manutenção e encerramento.

**CNAs (Cloud-Native Applications)**: são softwares projetados e construídos desde a origem para operar em ambientes de nuvem dinâmica (pública, privada ou híbrida). As APIs são o mecanismo central que torna as Cloud-Native Applications (CNAs) possíveis na prática. Como uma CNA é dividida em vários serviços independentes (microsserviços) e interfaces desacopladas, elas precisam de contratos claros e padronizados para conversar entre si e com o mundo externo.

**IDEAL**: representa os cinco atributos fundamentais de arquitetura que uma aplicação e suas APIs devem ter para serem consideradas verdadeiramente Cloud-Native (nativas da nuvem) (livro2: pág.10):

    + I – Isolated State (Estado Isolado): os serviços e APIs devem ser stateless (sem estado em memória). Qualquer dado persistente ou de sessão deve ficar isolado em bancos de dados externos, caches distribuídos (como Redis) ou storage, permitindo que qualquer instância da API seja destruída ou replicada sem perda de dados.

    + D – Distribution (Distribuição): a aplicação é dividida em componentes menores e distribuídos (como microsserviços ou funções serverless) que se comunicam pela rede via APIs, evitando pontos únicos de falha e permitindo escalar apenas as partes com maior demanda.

    + E – Elasticity (Elasticidade): capacidade de escalar recursos automaticamente para cima (aumentar réplicas em picos de acesso) e para baixo (reduzir contêineres em horários ociosos) com base em métricas em tempo real, otimizando custos na nuvem.

    + A – Automated Management (Gerenciamento Automatizado): todo o ciclo de vida — desde o build, testes, deploy (CI/CD), provisionamento de infraestrutura (IaC) até a recuperação automática de falhas (self-healing) — ocorre sem intervenção manual.

    + L – Loose Coupling (Baixo Acoplamento): os serviços dependem o mínimo possível da implementação interna uns dos outros. Eles interagem apenas por meio de contratos de API bem definidos (versionados) ou mensageria assíncrona (eventos/filas), permitindo evoluir ou substituir um serviço sem quebrar o restante do ecossistema.


## Estilo Rest/Restful

1. **Estilo Nulo**: o projetista começa com as necessidades do sistema como um todo, sem restrições, e então identifica e aplica restrições incrementalmente aos elementos do sistema, a fim de diferenciar o espaço de projeto e permitir que as forças que influenciam o comportamento do sistema fluam naturalmente, em harmonia com ele. Esse estilo enfatiza a contenção e a compreensão do contexto do sistema. Entendimento: é só o ponto de partida: um sistema sem nenhuma regra. As restrições abaixo são acrescentadas uma a uma.

2. **Cliente-Servidor**: separa as responsabilidades entre cliente e servidor: o cliente (navegador/frontend) envia a requisição e o servidor (backend/database) fornece a resposta. Essa restrição fornece maior portabilidade entre plataformas, pois clientes e servidores podem evoluir de forma independente, desde que a interface entre eles não seja alterada.

3. **Interação sem estado (stateless)**: cada requisição do cliente deve conter todas as informações necessárias para que o servidor compreenda e execute a operação, sem depender de requisições anteriores. O servidor não mantém estado de sessão (sem histórico); caso a aplicação exija persistência de estado, essa responsabilidade recai sobre o cliente. O cliente, por exemplo, deve fornecer detalhes de autenticação e autorização. 

4. **Cache**: para melhorar a eficiência da rede, adicionamos restrições de cache para formar o estilo cliente-cache-servidor sem estado. As restrições de cache exigem que os dados em uma resposta a uma solicitação sejam rotulados implícita ou explicitamente como armazenáveis ​​em cache ou não armazenáveis ​​em cache. Se uma resposta for armazenável em cache, o cache do cliente terá o direito de reutilizar esses dados de resposta para solicitações equivalentes posteriores. Um sistema de cache bem gerenciado elimina parcial ou totalmente algumas interações cliente-servidor, melhorando ainda mais a escalabilidade e o desempenho.

5. **Interface Uniforme**: uma interface padronizada simplifica e desacopla a comunicação entre componentes. Essa restrição se divide nos seguintes aspectos:

    5.1. Identificação de recursos: cada recurso é identificado de forma única, geralmente por meio de um URI. 

    5.2. Manipulação de recursos por representações: os recursos podem ser representados em diferentes formatos (como HTML, YAML, JSON ou XML), de acordo com as necessidades dos clientes. 

    5.3. Mensagens autodescritivas: cada mensagem deve incluir todas as informações necessárias para que seja compreendida e processada. Por exemplo, em uma mensagem HTTP, as informações estão contidas no corpo e nos cabeçalhos. 

    5.4. Hipermídia como Motor do Estado da Aplicação (Hateoas): os clientes devem ser capazes de navegar em APIs Rest utilizando os hiperlinks presentes na resposta da API. De preferência, os clientes precisam conhecer apenas o ponto de entrada inicial e, a partir dele, explorar as interações disponíveis por meio de links de hipertexto ou hipermídia. E a parte que quase ninguém implementa na prática. Há diferentes formatos/especificações de hipermídia: [Hal](https://stateless.co/hal_specification.html), [Hydra](https://www.hydra-cg.com/spec/latest/core/), [Json-LD](https://json-ld.org/), [Json Hiper-Schema](https://json-schema.org/specification/json-hyper-schema) e [Siren](https://github.com/kevinswiber/siren). 

6. **Sistema em Camadas**: o comportamento dos componentes pode ser encapsulado em uma hierarquia de camadas, na qual cada camada interage apenas com aquelas às quais está diretamente conectada. Como resultado dessa restrição, o conteúdo pode transitar, por exemplo, por gateways, proxies e proxies reversos, cada um atuando como uma camada. O cliente só conhece a camada com a qual conversa. Ele normalmente não consegue determinar se está conectado diretamente ao servidor A, B ou C ou a um intermediário no caminho. 

7. **Código sob demanda (opcional)**: a funcionalidade do cliente pode ser expandida ao permitir que ele baixe e execute scripts provenientes do servidor. Esse recurso possibilita novos comportamentos no cliente sem a necessidade de redistribuição. Bem, essa restrição é opcional. Na maioria das vezes, você enviará as representações estáticas dos recursos na forma de XML ou JSON, mas, quando necessário, você pode permitir que "return executable code" uma parte da sua aplicação funcione dessa forma; por exemplo, os clientes podem chamar sua API para obter o código de renderização de um widget da interface do usuário ou um script. 


## Modelos de maturidade de API

Modelos de maturidade são utilizados para medir e avaliar o nível de desenvolvimento de processos ou tecnologias. No contexto de software, eles analisam quão bem uma aplicação é projetada e implementada. E existem dois modelos geralmente aplicados a APIs baseadas em HTTP: 

1. **Classificação de APIs baseadas em HTTP (CohA)**

2. **Modelo de Maturidade de Richardson (RMM)**: [mais informações aqui](https://martinfowler.com/articles/richardsonMaturityModel.html). Em 2008, Leonard Richardson propôs um framework para descrever a maturidade de serviços web (APIs web) de acordo com sua aderência aos princípios de design do estilo arquitetural REST. O RMM se apoia em três restrições: métodos do HTTP, uso de URI e controles de hipermídia (conhecidos como Hateoas). O RMM é dividido em quatro níveis que vão do menos maduro (nível 0) ao mais maduro (nível 3). 

    2.1. Nível 0: uma API nesse nível utiliza um único URI e um único método HTTP. 

    2.2. Nível 1 - recursos: uma API nesse nível utiliza URIs distintos para identificar os recursos do sistema, mas ainda depende de um único método HTTP (geralmente POST). 

    2.3. Nível 2 - verbos HTTP: utiliza URIs distintos para identificar recursos do sistema e aplica múltiplos métodos HTTP a cada recurso, permitindo a execução das operações CRUD (Create, Read, Update e Delete). 

    2.4. Nível 3 - controles de hipermídia: herda todas as propriedades do nível 2, mas é enriquecida com controles de hipermídia. Esses controles em links autodescritivos que informam quais ações estão disponíveis no estado atual do recurso da API. O Hateoas possibilita que consumidores naveguem pelas APIs e reduz a dependência dos desenvolvedores em relação à documentação. 

Obs: APIs Restful são as APIs em nível 3 de maturidade. E APIs Restless são as APIs em nível 2 e ou inferior. 


## Padrões de Design

1. **Idioma da API**: inglês americano.

2. **Nomenclatura de APIs**: em uma API Rest, a norma é adotar nomes orientados a recursos (dados) e no plural. Ex: /orders/123. Por outro lado, APIs de GraphQL, gRPC ou Brokers normalmente seguem uma abordagem orientada à finalidade, o que possibilita maior flexibilidade permitindo o uso tanto de nomes no singular quanto no plural. 

3. **Versionamento (ou controle de versão)**: APIs estão em constante mudança e evolução. Por isso, precisamos levar o versionamento em consideração, de modo a permitir que atendam a todos os seus usuários à medida que as mudanças ocorrem. Há várias abordagens de versionamento:

    3.1. Versionamento por caminho (URI): /v1/orders/123.

    3.2. Versionamento por parâmetro de consulta: /orders?api-version=v1 ou /orders?resource-version=4.2.3

    3.3. Versionamento por header (cabeçalho): Accept: application/vnd.example+json;api-version=1

    3.4. Versionamento via payload da mensagem: { "version": "v1", data: {...} }

    3.5. Outras: versionamento semântico; versionamento por calendário; versionamento por hash.

4. **Compressão**: à medida que os dados crescem, o custo de transferência entre sistemas também aumenta e pode afetar a experiência do usuário. Talvez isso não seja perceptível em escala de megabytes, mas, conforme os dados se expandem para gigabytes ou mais, o tempo e o custo envolvidos na movimentação de dados pode se tornar problemático. Por conta disso, esses dados podem ser comprimidos em texto ou em binários. Exemplos de formatos em texto: ASCII, UTF-8, XML, JSON e YAML. Exemplos de formatos em binário (mais eficientes): [Apache Avro](https://avro.apache.org/), Amazon Ion, MessagePack, [Protocol Buffers](https://protobuf.dev/) e [Apache Thrift](https://thrift.apache.org/).  

5. **Filtragem**: a filtragem permite recuperar dados específicos a partir de um conjunto de dados maior, com base em condições de seleção. Em APIs Rest, a forma mais comum de aplicar filtragem é adicionar critérios como parâmetros de consulta ao URI. Ex: https://example.com/api/v1/books?language=en. E existem duas principais abordagens para transferir critérios de filtragem à API: 

    5.1. A primeira utiliza uma string de filtro, que é enviada à API dentro do parâmetro de consulta. O formato dessa string depende da tecnologia de armazenamento utilizada. Por exemplo, se for banco de dados SQL, "country='Denmark' AND snowfall >= 0.5 AND rain >= 0.1". Claro, isso será sanitizado, controlado e interpretado para evitar ataques por injeção de SQL.

    5.2. A segunda abordagem (mais comum), conhecida como filtragem por campo, utiliza dados de filtragem enviados à API como parâmetros de consulta. Por exemplo: /api/v1/books?country=Denmark&snowfall>=0.5&rain>=0.1.

6. **Contagem e Ordenação**: a contagem serve para determinar o número total de registros. A ordenação organiza dados em ordem crescente ou decrescente, utilizando propriedades como tempo, nome ou números.

7. **Paginação**: é um padrão de design que busca resolver o problema de carregamento de grandes volumes de dados em páginas. Cada página contém um subconjunto dos dados, determinado pelo tamanho da página (número de itens) e funcionando como uma janela sobre o conjunto ao exibir apenas uma parte dos dados por vez. Diversas abordagens podem ser adotadas para implementar a paginação, mas as mais comuns são: 

    7.1. Paginação baseada em deslocamento (offset-based): há duas variações dessa técnica, a primeira utiliza o número de páginas como parâmetro de consulta de requisição. O valor de page nos campos de next e previous é incrementado e decrementado em uma unidade e o campo count indica a quantidade total de objetos no conjunto de dados. A segunda variação utiliza os parâmetros de consulta limit e offset. O parâmetro limit define a quantidade total de itens a ser retornada, enquanto o offset indica o ponto de início dos resultados em relação ao conjunto completo de itens não paginados. A principal vantagem é permitir que os clientes estimem o número total de páginas e tenha acesso direto a uma página específica. Por outro lado, pode se tornar ineficiente em conjuntos de dados muito grandes, resultando em tempos de resposta mais lentos. Outro problema é quando há exclusões ou inserções de itens, pois itens podem deixar de aparecer ou serem repetidos na página seguinte. (livro1: pág.77)

    7.2. Paginação baseada em cursor (cursor-based): utiliza um cursor (ponteiro) para indicar a posição dentro do conjunto de dados. Esse cursor precisa ser um valor único e sequencial para permitir ordenação, como uma chave primária de banco de dados. Ele é codificado e aparece como um token que não é compreendido pelo cliente, mas que a API consegue interpretar. A API sabe como decodificar o cursor e utilizá-lo para navegar pelo banco de dados. (livro1: pág.78)

8. **Tarefas de longa duração**: em geral, clientes e servidores de API utilizam tempos limites (timeouts) predefinidos para evitar esperas indefinidas. Esse mecanismo é eficaz apenas para tarefas com duração de processamento relativamente curta, e falha em cenários onde o tempo de execução excede o timeout, como no processamento de grandes volumes de dados ou em transformações de vídeo. Nesses casos, o padrão de tarefa de longa duração (long-running operations) pode ser uma solução útil. Nessa abordagem, o cliente envia uma requisição que dispara o processamento da tarefa. Em vez de retornar o resultado do processamento, a API retorna um identificador único da tarefa, que o cliente usa para consultar seu status (progresso). Quando aceita, a API Rest deve retornar o código de status 202 (accepted). Uma maneira de expor a tarefa é definir um recurso no nível superior da API, como /api/v1/tasks.

9. **Duplicação de requisições**: essa duplicação pode ocorrer por cliques repetidos na interface. Para evitar os efeitos indesejados da duplicação, o cliente pode gerar um ID de requisição e incluí-lo na requisição enviada. Quando a API recebe uma requisição com o mesmo ID pela segunda vez, ela lida com a duplicação de forma adequada, por exemplo, retornando a resposta bem-sucedida anterior ou um erro. 

10. **Repetição de requisições**: outro aspecto que precisamos considerar no design de uma API é o momento adequado para repetir uma requisição malsucedida. Uma requisição pode falhar por estar inválida, falha na rede, erro no servidor ou lógica incorreta na aplicação. Se a falha for causada por um problema do lado da API, a requisição original deve ser reenviada posteriormente. Há várias técnicas, por exemplo: retry storm, cutoff, [circuit breaker](https://oreil.ly/e1mZS). 

11. **Limitação de taxa**: essa técnica impõe um limite ao número de requisições que um único cliente pode realizar a um mesmo endpoint dentro de um intervalo de tempo determinado. Essa abordagem também pode ser utilizada para reduzir o impacto de ataques de força bruta ou de negação de serviço (Denial of Service - DoS).

12. **Cache**: é uma técnica que otimiza o ciclo de requisição-resposta ao reduzir a necessidade de o cliente buscar novamente os recursos no servidor. Ela melhora a capacidade de resposta do cliente e reduz a carga sobre o servidor. Há duas abordagens: cache do lado do cliente e cache do lado do servidor. (livro1: pág 83)

13. **Exclusão**: de acordo com os princípios das APIs Rest, a exclusão de recursos pode ser feita de duas formas: soft delete (exclusão lógica) ou hard delete (exclusão física). O soft delete preserva o recurso, mas o marca como excluído. O hard delete remove o recurso do sistema. Importante: o soft delete não atende completamente aos requisitos de exclusão de dados exigidos por diversas regulamentações de proteção de dados pelo mundo. 


### Nomenclatura dos recursos da API Rest

[Referência aqui](oreil.ly/6wqnt)

1. Regra n1: use substantivos no plural para coleções.

```bash
# GOOD
GET /products              # get all the products
GET /products/{product_id} # get one product

# BAD
GET /product/{product_id}
```

2. Regra n2: não adicione segmentos de caminho desnecessários.

```bash
# GOOD
GET /v3/application/listings/{listing_id}
GET /listings/{listing_id}/options/{option_id}

# BAD
PATCH /v3/application/shops/{shop_id}/listings/{listing_id}
GET /v3/application/shops/{shop_id}/listings/{listing_id}/properties
PUT /v3/application/shops/{shop_id}/listings/{listing_id}/properties/{property_id}
```

3. Regra n3: não adicione .json ou outras extensões à URL.

    * URLs são identificadores de recursos, não representações. Adicionar informações de representação à URL significa que não existe uma URL canônica para um "objeto". Os clientes podem ter dificuldade em identificar "objetos" de forma única por meio da URL.
    * O HTTP já oferece cabeçalhos ( Accept, Accept-Charset, Accept-Encoding, Accept-Language) para negociar representações.

4. Regra n4: não retorne arrays como respostas de nível superior. 

A resposta de nível superior de um endpoint deve sempre ser um objeto, nunca uma matriz.
```bash
# GOOD
GET /things returns:
{ "data": [{ ...thing1...}, { ...thing2...}] }

# BAD
GET /things returns:
[{ ...thing1...}, { ...thing2...}]
```
O problema é que é muito difícil fazer alterações retrocompatíveis quando você retorna arrays. Objetos permitem que você faça alterações aditivas.

A evolução comum óbvia neste exemplo específico será a adição de paginação. Você sempre pode adicionar totalCountcampos hasMore e os clientes antigos continuarão funcionando. 

5. Regra n5: não retorne estruturas de mapa.

Vejo com frequência estruturas de mapa sendo usadas para coleções em respostas JSON. Retorne um array de objetos em vez disso.
```bash
# BAD
GET /things returns:
{
    "KEY1": { "id": "KEY1", "foo": "bar" },
    "KEY2": { "id": "KEY2", "foo": "baz" },
    "KEY3": { "id": "KEY3", "foo": "bat" }
}

# GOOD 
GET /things returns:
{
    "data": [
        { "id": "KEY1", "foo": "bar" },
        { "id": "KEY2", "foo": "baz" },
        { "id": "KEY3", "foo": "bat" }
    ]   
}
```
O pior aspecto de retornar estruturas de mapa é que suas chaves conceituais podem mudar com o tempo, e a única maneira de migrar é quebrar a compatibilidade com versões anteriores. 

Exceção à regra de não-mapeamento. A exceção à regra de não-mapeamento são os pares chave/valor simples:
```bash
# OK
{ 
    "key1": "value1",
    "key2": "value2"
}
```

6. Regra n6: use strings para todos os identificadores. 

Use sempre strings para identificadores de objetos, mesmo que sua representação interna (ou seja, o tipo da coluna do banco de dados) seja numérica. Basta converter o número para string.
```bash
# BAD
{ "id": 123 }

# GOOD
{ "id": "123" }
```

7. Regra n7: use prefixos nos seus indicadores.

Se sua aplicação for minimamente complexa, você acabará com muitos tipos de objetos diferentes. Manter IDs opacos organizados é um desafio mental tanto para você quanto para os desenvolvedores do seu cliente. Você pode melhorar drasticamente a ergonomia da sua API tornando os diferentes tipos de IDs autodescritivos.

Os identificadores do Stripe têm prefixos de duas letras mais um sublinhado:in_1MVpWEJVZPfyS2HyRgVDkwiZ

Todos irão apreciar a redução da carga de trabalho de suporte quando for possível diferenciar instantaneamente entre um "ID de item de linha de pedido", um "ID de item de linha de pedido de atendimento" e um "ID de item de linha de fatura".

```bash
const toPublicId = (prefix: string, id: string) => `${prefix}_${id}`;

const fromPublicId = (prefix: string, publicId: string): string => {
    if (!publicId.startsWith(`${prefix}_`)) throw new Error("ID inválido para este recurso");
    return publicId.slice(prefix.length + 1);
};
```

8. Regra n9: seja consistente: Faça o possível para manter a consistência dos campos entre objetos com significados semelhantes.

9. Regra n10: utilize um formato de erro estruturado.

Meus formatos de erro se parecem com isto, mais ou menos com uma exceção (Java):
```bash
{
  "message": "You do not have permission to access this resource",
  "type": "Unauthorized",
  "types": ["Unauthorized", "Security"],
  "cause": { ...recurse for nested any exceptions... }
}
```

10. Regra n11: forneça mecanismos de idempotência.

11. Regra n12: use strings ISO8601 para registros de data e hora.

Use strings para os registros de data e hora, não números como milissegundos desde a época. A legibilidade humana é importante! Alguém que olhar rapidamente para "2023-12-21T11:17:12.34Z" pode perceber que se trata de um mês no futuro; alguém que olhar para 1703157432340 não perceberá.

Existe um formato padrão para registros de data e hora. Ele se parece com a string acima (incluindo o 'T'). Todos os seus clientes terão fácil acesso a rotinas de biblioteca que analisam e geram esse formato.

Todos os registros de data e hora devem estar em UTC ("Z").

Regra nº 12a: Use ISO8601 para todos os valores relacionados a data/hora.
A norma ISO 8601 padroniza formatos para muitos outros conceitos relacionados a datas e horas, incluindo datas e horas locais (sem fuso horário), durações e intervalos. Utilize-os.

Regra nº 12b: NÃO confie nas configurações padrão do seu idioma/plataforma.
Muitas plataformas de desenvolvimento não geram formatos ISO8601 por padrão. Pior ainda, o formato padrão geralmente varia dependendo da localidade e/ou fuso horário da máquina! Sempre que você formatar um valor de data/hora em sua API, verifique a saída. Sempre há uma maneira de gerar ISO8601 (dica: o Javascript tem Date.toISOString()).


## Listas e APIs abertas

1. [Catálogo de APIs Governamentais do Brasil](https://www.gov.br/conecta/catalogo/);
2. [Portal de dados abertos do Gob Br](https://dados.gov.br/home);
3. [Brasil API](https://brasilapi.com.br/);
4. [Rapid API - APIs públicas gratuitas para Devs](https://rapidapi.com/collection/list-of-free-apis);
5. [APIs Guru](https://apis.guru/);
6. [Free Public APIs](https://www.freepublicapis.com/);
7. [Public APIs](https://github.com/public-apis/public-apis);
8. [Public APIs Dev](https://publicapis.dev/);
9. [Programmable Web](https://github.com/api-evangelist/programmableweb);
10. [Programmable Web API Directory](https://apis.io/apis/programmableweb/programmableweb-directory/);


## Documentação

A Especificação OpenAPI ou OAS, anteriormente conhecida como Swagger, é a ferramenta mais popular para documentar APIs que utilizam HTTP. A OAS utiliza formatos legíveis por humanos, como [YAML](https://yaml.org/) ou [JSON](https://www.json.org/json-en.html), para definir um documento textual que contém a especificação da API.

O documento OAS pode ser transformado em uma interface interativa com o uso de ferramentas como [ReDoc](https://redocly.com/), [Postman](https://www.postman.com/) e [Swagger UI](https://swagger.io/open-source/swagger-ui/). 

Embora a OAS seja uma opção muito utilizada para descrever APIs síncronas, ela apresenta suporte limitado para APIs assíncronas. Se suas APIs operam de forma assíncrona, considere utilizar o [AsyncAPI](https://www.asyncapi.com/en).

Três abordagens para especificação de API: gerada automaticamente, gerada manualmente e gerada parcialmente. (livro1: pág 197)


## Referências

1. [Livro1: Dominando Estilos de APIs](https://m.media-amazon.com/images/I/71+n66Bbt3L.jpg);
2. [Livro2: Padrões para Design de API](https://m.media-amazon.com/images/W/BW_MEDIAX_AVIF_MEASUREMENT_1306696-T4/images/I/71Ynaw5Fu-L._SL1500_.jpg);
3. [Guia de design de APIs do Google](https://google.aip.dev/1); 
4. [Guia de projeto da API do Google](https://docs.cloud.google.com/apis/design?hl=pt-br);
5. [Diretrizes de design de APIs Rest da Microsoft](https://learn.microsoft.com/pt-br/azure/architecture/best-practices/api-design);
6. [Rest API tutorial](https://restapitutorial.com/);
7. [Restful API tutorial](https://restfulapi.net/);
8. [Modelo de Maturidade de Richardson - RMM](https://martinfowler.com/articles/richardsonMaturityModel.html);
9. [Especificação Siren - Hateoas](https://github.com/kevinswiber/siren);
10. [Documentação - OpenAPI Specification](https://swagger.io/specification/).


