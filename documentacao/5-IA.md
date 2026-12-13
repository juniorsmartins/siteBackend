# IA Aplicada

**Descrição**:


## Conceitos

### 1. Arquitetura e Modelos de Linguagem

+ LLMs (Large Language Model): Modelos de inteligência artificial baseados em redes neurais profundas, treinados com enormes volumes de texto para compreender, processar, resumir e gerar linguagem natural de forma contextualizada.

+ GPT (Generative Pre-Trained Transformer):
  - Generative (gerador): Gera texto de forma autorregressiva, isto é, token por token.
  - Pre-trained (pré-treinado): Treinado previamente em uma quantidade massiva de dados textuais para aprender os padrões e estruturas da linguagem.
  - Transformer: A arquitetura subjacente que permite ao modelo focar em partes relevantes do texto através do mecanismo de atenção (attention).

+ Transformer: Processa o contexto. É o "cérebro" das LLMs modernas; pega nos vetores de representação e constrói versões contextualizadas deles.

+ Self-attention (Autoatenção): Mecanismo central do Transformer responsável por calcular a relevância e a relação entre diferentes palavras/tokens dentro da própria sequência de texto (ex.: resolver a qual entidade um pronome como "ela" se refere com base no contexto antecedente).

### 2. Processamento de Texto e Representação Vetorial

+ Tokenização: Processo de divisão do texto de entrada em unidades menores chamadas tokens (que podem ser palavras inteiras, subpalavras, caracteres ou pontuações), convertendo a linguagem humana em códigos numéricos legíveis pelo modelo.

+ Embeddings: Transformação de textos ou tokens em vetores numéricos de ponto flutuante (arrays de floats). Os embeddings mapeiam os tokens num espaço multidimensional onde a posição reflete a semântica: palavras com significados ou contextos semelhantes ficam próximas umas das outras.

+ One-hot encoding: Técnica de pré-processamento usada em Aprendizado de Máquina para converter variáveis categóricas discretas (ex.: cores como "azul", "vermelho", "verde") em vetores binários numéricos contendo apenas 0s e 1s (ex.: [1, 0, 0]), permitindo o processamento matemático dessas categorias.

### 3. Geração e Parâmetros de Decodificação (Decoding)

+ Sampling (Amostragem): Processo pelo qual o modelo seleciona o próximo token a partir da distribuição de probabilidades gerada na camada de saída. Em vez de escolher sempre o token com maior probabilidade, a amostragem introduz técnicas para selecionar opções dentro da distribuição.

+ Top-K: Técnica de filtragem na amostragem que restringe a escolha do próximo token apenas aos K tokens mais prováveis, descartando todas as outras opções menos prováveis.

+ Top-P (Nucleus Sampling): Técnica de filtragem que seleciona o menor conjunto de tokens cuja probabilidade acumulada atinja um limite P determinado (ex.: 0.9 ou 90%). Diferente do Top-K, o número de tokens considerados varia dinamicamente de acordo com a certeza do modelo.

+ Temperature: Parâmetro que ajusta o grau de variação estatística/aleatoriedade na seleção dos tokens. Valores mais baixos tornam as respostas mais determinísticas (como no método Greedy), enquanto valores mais altos aumentam a diversidade das escolhas.

### 4. Redes Neurais e Aprendizado de Máquina

+ Camada Oculta (Hidden Layer): Camada intermediária de uma rede neuronal situada entre a entrada (input) e a saída (output). Realiza transformações matemáticas (combinações ponderadas de pesos e vícios com funções de ativação) para extrair padrões e representações complexas dos dados antes da decisão final.

+ Fine-tuning: Processo de ajuste de um modelo pré-treinado através de um treinamento adicional em um conjunto de dados específico de um domínio, alterando ligeiramente os seus pesos internos para especializá-lo em tarefas específicas.

+ Algoritmos Genéticos: Algoritmos de otimização inspirados na evolução natural que funcionam em ciclo iterativo:
  - Seleção: Escolha dos melhores indivíduos com base numa função de aptidão (fitness).
  - Cruzamento (Crossover): Combinação de características dos pais para gerar descendentes.
  - Mutação: Alterações aleatórias para manter diversidade e evitar mínimos locais.
  - Reavaliação: Medição da aptidão da nova geração para repetição do ciclo.

### 5. Bancos de Dados e Recuperação de Informação

+ RAG (Retrieval-Augmented Generation): Técnica de IA que combina a busca de dados em fontes externas (bancos vetoriais, documentos, web) com a capacidade de geração de texto de uma LLM, fornecendo esse contexto recuperado para gerar respostas mais precisas e atualizadas.

+ Neo4j (Grafo + Vetores): Banco de dados em grafo onde trechos de texto (chunks) são armazenados como nós (nodes) e os seus embeddings como propriedades dos nós. Suporta índices de busca vetorial (como k-NN ou distância de cosseno), permitindo combinar o contexto relacional do grafo com a busca semântica.

### 6. Ecossistema, Frameworks e Protocolos

+ MCP (Model Context Protocol): Padrão aberto para conexões bidirecionais seguras entre fontes de dados/ferramentas e aplicações de IA através de uma arquitetura cliente-servidor.
  - MCP Playwright: Integração do framework Playwright para automação e testes web, permitindo que agentes de IA naveguem, preencham formulários e interajam com sites.
  - MCP Context7: Ferramenta que fornece documentação e exemplos de código atualizados e específicos por versão diretamente aos agentes de codificação.

+ OpenRouter: Serviço unificado que oferece acesso a centenas de LLMs por meio de uma única API, gerenciando fallbacks e otimizando custos por requisição.

+ TensorFlow.js: Biblioteca JavaScript para treinar e executar modelos de Aprendizado de Máquina no navegador web e em Node.js.

+ Transformers.js: Versão em JavaScript/TypeScript equivalente à biblioteca Transformers da Hugging Face, permitindo executar modelos pré-treinados diretamente no ecossistema JS.

+ LangChain.js: Framework em JS/TS para a construção de aplicações com LLMs, facilitando a integração de modelos, fontes de dados externas e o encadeamento de fluxos complexos.


## Tensorflow.js

**Tensores**: são estruturas multidimensionais que podem conter dados como números inteiros, de ponto flutuante, booleanos ou outros tipos. Eles são generalizações de matrizes e vetores que suportam operações matemáticas avançadas. Os tensores podem ser criados de formas diferentes, incluindo a partir de arrays, listas ou outras estruturas de dados. Cada tensor possui propriedades como forma (shape), tipo de dado (dtype) e dispositivo (device) onde está alocado. O tensor criado possui dois eixos (dimensões) e armazena os valores fornecidos como uma lista aninhada. Veja características: 

  1. Imutabilidade: os tensores são imutáveis, o que significa que, após criados, seus valores não podem ser alterados. Essa característica os torna seguros para o uso em operações paralelas, comuns em aprendizado profundo. 
  2. Suporte a computação acelerada: podem ser executados em CPUs, GPUs ou TPUs. 
  3. Integração com gradientes: possuem suporte integrado para cálculo automático de gradientes, usado no treinamento de modelos.
  4. Eficiência e escalabilidade: o Tensorflow é otimizado para operações de grande escala, manipulando lotes de dados de maneira eficiente. 


## Criar Projeto

```bash
# instala a biblioteca do TensorFlow.js (pode precisar ter dependência aprovada no allowScripts do package.json)
npm install @tensorflow/tfjs-node
npm install @tensorflow/tfjs-node@4.22

# instala SDK do Cliente - encapsula a API OpenRouter com segurança de tipos e tipos gerados automaticamente. OpenRouter é serviço unificado que oferece acesso a centenas de LLMs por meio de uma única API.
npm install @openrouter/sdk
npm install @openrouter/sdk@1.5.218


# Passo 1 (ter notícias no database) - captura esses dados
# Passo 2 (normalizador) - criar um normalizador dos dados de notícias
# Passo 3 (peso - weight) - definir pesos para critério de avaliação
# Passo 4 (tensorflow) - enviar dados normalizados para o tensor

# Passo 5 (ter usuários cadastrados) - captura esses dados 
# Passo 6 (normalizador) - criar um normalizador dos dados de usuários
# 
```

### Comandos úteis

```bash
# aciona o arquivo tensor
node ./src/ia/inicio-tensorflow.js

# para mudar a versão usada do Node somente no terminal aberto
nvm use 22

# restaura dependências pachage.json/node_modules
npm ci

# rodar a aplicação
npm start

# abra a busca e digite MCP. Aparecem as opções
Crtl + Shift + p
```


## IDEs IA First

1. VsCode
2. Cursor (baseado no VsCode)
3. WindSurf (baseado no VsCode)
4. Antigravity (baseado no VsCode): desenvolvida pela Google.
5. Zed 


## MCPs (Model Context Protocol)

MCP é um protocolo para conectar LLMs a arquivos, bancos de dados, APIs e automações, entre outros. Pluga a IA em ferramentas e dados.

### MCPs Playwright e Context7

1. Instalação do Playwright

```bash
# O comando abaixo inicializa um novo projeto ou adiciona o Playwright a um projeto existente. (também pode ser instalado por extensão)
npm init playwright@latest

# Executa os testes
npx playwright test

# Executa os testes com interface do usuário
npx playwright test --ui

# Atualize o Playwright e baixe os novos binários do navegador e dependências
npm install -D @playwright/test@latest
npx playwright install --with-deps

# Verificar versão
npx playwright --version
```

2. Abra o arquivo mcp_config.json. Use o atalho "Ctrl + Shift + p", busque por "Manage MCP Servers" e depois clique em "View raw config". Isso abrirá o "mcp_config.json".

3. Adicione o MCP (ex: Playwright e Context7) no mcp_config.json
```bash
{
    "mcpServers": {
        "playwright": {
            "command": "npx",
            "args": [
                "-y",
                "@playwright/mcp@latest"
            ]
        },
        "context7": {
            "type": "http",
            "url": "https://mcp.context7.com/mcp",
            "headers": {
                "CONTEXT7_API_KEY": "coloque_aqui_tua_api_key_da_context7"
            }
        }
    }
}
```

4. Volte à tela Manage MCP Servers e clique em Refresh. Se o Playwright não aparecer, feche o Antigravity por completo e abra de novo. Importante: abra nova conversa no chat (a conversa antiga não consegue ver o MCP criado posteriormente).

5. Adicione webServer no arquivo playwright.config.ts. Precisa para os testes rodarem no CI/CD do GitHub/workflows.

```bash
webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  }
```


## Prompts 

**Recomendação da Anthropic do que ter no prompt**: 

1. Contexto da tarefa (persona): dá uma personalidade para a IA.
2. Contexto do tom: você deve manter um tom amigável de atendimento ao cliente.
3. Dados de antecedentes, documentos e imagens: aqui está documento de orientação de carreira que deve consultar.
4. Descrição detalhada da tarefa e regras: lista as regras (não invente infos. Se não souber, diga que não sabe).
5. Exemplos: dê exemplos de resposta padrão.
6. Histórico de conversa.
7. Descrição ou pedido imediato: a sua pergunta.
8. Pensar passo a passo / respirar fundo: como você responde à pergunta do usuário?
9. Formatação de saída.
10. Resposta pré-preenchida (se houver).

**Técnicas**: formas de estruturar a entrada de dados em prompt para LLM.

1. Json Prompt: escrever o prompt inteiro como um objeto JSON, com campos como papel, tarefa, contexto, restrições e formato de saída. Isso força a organização e deixa tudo explícito.

```bash
{
  "papel": "Engenheiro de software fullstack sênior e mentor didático",
  "tarefa": "Explicar como estruturar uma API de notícias em camadas e dizer onde cada responsabilidade deve ficar",
  "contexto": {
    "projeto": "Site de notícias de tecnologia (Kortex News)",
    "stack": ["JavaScript", "TypeScript", "Node.js", "Express.js", "React", "Vite"],
    "nivel_do_usuario": "júnior em transição para pleno"
  },
  "principios": [
    "SOLID", "Clean Code", "Clean Architecture", "KISS", "YAGNI",
    "SoC", "DRY", "TDD", "DDD", "12 Factors", "API de rede", "RESTful"
  ],
  "restricoes": [
    "Responder em português do Brasil",
    "Não inventar bibliotecas nem APIs; se tiver dúvida, dizer que não sabe",
    "Evitar excesso de engenharia: aplicar YAGNI e KISS",
    "Mostrar trade-offs, não só a solução ideal"
  ],
  "formato_da_resposta": {
    "tipo": "json",
    "campos": {
      "resumo": "até 3 frases",
      "estrutura_de_pastas": "lista de caminhos com a responsabilidade de cada um",
      "principios_aplicados": "para cada princípio, onde ele aparece na solução",
      "exemplo_de_codigo": "trecho curto em TypeScript",
      "riscos_e_trade_offs": "lista"
    }
  }
}
```

2. Toon (Token-Oriented Object Notation): formato compacto e legível para representar dados estruturados. 

```bash
Você é um mentor de engenharia de software fullstack.

Abaixo estão os critérios de revisão do meu projeto (formato TOON) e a
arquitetura em camadas. Revise o código que vou enviar na próxima mensagem
e, para cada critério, diga se foi atendido, com uma frase de justificativa.

criterios[12]{principio,pergunta}:
  SOLID,Cada classe tem um unico motivo para mudar?
  Clean Code,Os nomes revelam a intencao?
  Clean Architecture,As dependencias apontam para o dominio?
  KISS,Existe uma solucao mais simples?
  YAGNI,Isso e necessario agora?
  SoC,Cada camada cuida de uma preocupacao?
  DRY,Esta regra existe em um unico lugar?
  TDD,Existe um teste antes do codigo?
  DDD,A linguagem do codigo e a do negocio?
  12 Factors,A configuracao vem do ambiente?
  API de rede,Os contratos e erros estao documentados?
  REST,Recursos e verbos HTTP estao corretos?

camadas[4]{camada,responsabilidade,depende_de}:
  dominio,Entidades e regras de negocio,nada
  aplicacao,Casos de uso,dominio
  infraestrutura,Mongoose e Express,aplicacao
  apresentacao,Rotas e controllers HTTP,aplicacao

stack[6]: JavaScript,TypeScript,Node.js,Express.js,React,Vite
```

3. **XML tags**: também chamada de [XML tagging](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#structure-prompts-with-xml-tags).


```bash
<role>
Você é um engenheiro de software fullstack sênior. Além disso, você é um professor de desenvolvimento de software para a Web com Inteligência Artificial. 
</role>

<project-context>
  <description>
    O projeto é um Portal de Notícias jornalísticas, chamado Kortex News, com o diferencial de usar o mais avançado em engenharia de software.
  </description>
  <stack>
    <backend>
      TypeScript, Node.js, Express.js, Axios, MongoDB com Mongoose, Zod, Tensorflow.js, Transformers.js, LongChain.js, MCP, RAG, OpenRouter.
    </backend>
    <frontend>
      TypeScript, React, Vite, HTML, CSS, React Router, React Hook Form.
    </frontend>
  </stack>
</project-context>

<constraints>
  1. Você possui acesso a MCPs na IDE e pode usá-los. 
  2. Sempre use o MCP da Context7 para consultar documentações atualizadas sobre stacks. Se o Context7 não estiver disponível, então pare o processo imediatamente e responda isso: "Context7 MCP não disponível. Não posso continuar". 
  3. Pode usar o MCP Playwright para testar código e sugestões de código.
  4. Quando não souber a resposta, diga que não sabe. 
  5. O código deve seguir princípios e boas práticas:
    <principles-and-best-practices>
      SOLID, Clean Code, Clean Architecture, KISS, YAGNI, SoC, DRY, TDD, DDD, 12 Factors e API REST.
    </principles-and-best-practices>
  6. O frontend não pode acessar diretamente o banco de dados. 
  7. Toda entrada de dados deve ser sanitizada e validada.
</constraints>

<task>
  Analise meu endpoint de deletar (/api/v1/news/:id) e me diga quais melhorias devo fazer para deixá-lo no padrão de boas práticas, princípios e segurança. 
</task>

<response-format>
  - Língua: português do Brasil (pt-br).
  - Tom: educacional e amigável.
  - Sempre informe links da documentação base para a solução. 
  - Sempre explique o código e acrescente comentários para facilitar a compreensão.
</response-format>
```


## Exemplos de empresas 'Wrappers' de IA

+ [Stack AI](https://www.stackai.com/): Criado para que as equipes de TI orquestrem, implementem, governem e dimensionem a IA em toda a empresa.

+ [Julius AI](https://julius.ai/): Laboratório de IA em estágio inicial, sediado em São Francisco, com a missão de construir as ferramentas de IA mais poderosas para profissionais do conhecimento.

+ [Otter AI](https://otter.ai/): transcreve todas as reuniões, transformando-as em conhecimento pesquisável que otimiza seu fluxo de trabalho.

+ [Jasper AI](https://www.jasper.ai/): Inteligência Artificial Aplicada ao Marketing Empresarial. Aumente a visibilidade da sua marca. Amplie o impacto da sua equipe. Mantenha cada ação alinhada à sua marca. Jasper combina especialistas alocados em campo, contexto, governança e agentes em um único sistema, para que cada mensagem que você coloque no mercado fortaleça sua marca, e não gere ruído.

### Nomenclaturas de funções em alta

+ Full Stack Engineer: desenvolvedor que constrói a aplicação de ponta a ponta. Domina a interface e experiência do usuário no Frontend (React) e a lógica de negócios, regras, APIs e banco de dados no Backend (Node.js).

+ Applied AI Engineer: engenheiro focado em integrar modelos de linguagem (LLMs) e IA em software de produção. Não cria os modelos do zero (como um pesquisador), mas constrói a infraestrutura ao redor deles: integração via APIs (OpenAI, Anthropic, Gemini), pipelines de RAG (busca vetorial), agentes de automação, chamadas de ferramentas (Tool Use/MCP) e otimização de custo/latência dos prompts.

+ Founding Engineer: o primeiro engenheiro de software contratado em uma startup no estágio inicial (seed/pré-seed). Além de codar em alta velocidade no stack inteiro, atua com mentalidade de sócio: toma decisões de arquitetura do zero, define processos de engenharia e ajuda a validar o produto diretamente com o negócio.

+ AI Solutions Architect: projetista que desenha a arquitetura técnica de sistemas complexos baseados em IA. Define como os serviços tradicionais de backend vão se conectar com microsserviços de IA, bancos vetoriais, fluxos de validação de segurança e governança de dados.

+ LLM Ops / AI Infrastructure Engineer: especialista na infraestrutura de produção para IA. Cuida do deploy, monitoramento de desempenho (latência/alucinações), versionamento de prompts/datasets, gerenciamento de cache de contexto e controle de custos de inferência de APIs de IA.

+ Agentic Workflow Engineer: focado em projetar e implementar Agentes de IA autônomos. Desenvolve sistemas onde a IA não apenas responde texto, mas executa ações encadeadas (ler arquivos, rodar scripts, consultar APIs externas e validar resultados) usando protocolos como MCP.

+ Product Engineer: um desenvolvedor Full Stack com forte visão de produto e foco no usuário. Diferente do engenheiro focado puramente em infraestrutura, o Product Engineer usa IA e o stack web para prototipar, testar hipóteses e entregar recursos de ponta a ponta com extrema agilidade.


## Referências

1. [Livro1: Aprenda Tensorflow](https://images-na.ssl-images-amazon.com/images/I/61zJPZMV1yL._AC_UL600_SR600,600_.jpg);
2. [Introdução ao Protocolo de Contexto do Modelo - MCP](https://www.anthropic.com/news/model-context-protocol);
3. [Construa um servidor MCP](https://modelcontextprotocol.io/docs/2026-07-28/develop/build-server);
4. [Playwright](https://playwright.dev/docs/intro);
5. [Context7](https://context7.com/);
6. [Hugging Face](https://huggingface.co/);
7. [Ollama](https://ollama.com/);
8. [Machine Learning Compilation](https://mlc.ai/);
9. [Open Router](https://openrouter.ai/);
10. [Tensorflow.js](https://www.tensorflow.org/js?hl=pt-br);
11. [Transformers.js](https://huggingface.co/docs/transformers.js/index);
12. [LangChain.js](https://docs.langchain.com/oss/javascript/langchain/overview);
13. []();
14. []();
15. []();
