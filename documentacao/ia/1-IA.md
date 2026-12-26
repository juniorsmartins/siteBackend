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

+ MCP (Model Context Protocol): padrão aberto para conexões bidirecionais seguras entre fontes de dados/ferramentas e aplicações de IA através de uma arquitetura cliente-servidor.

  - MCP Playwright: integração do framework Playwright para automação e testes web, permitindo que agentes de IA naveguem, preencham formulários e interajam com sites.

  - MCP Context7: ferramenta que fornece documentação e exemplos de código atualizados e específicos por versão diretamente aos agentes de codificação.

  - [MCP Paper](https://paper.design/): a função é permitir que agentes de IA leiam e escrevam diretamente em arquivos de design no Paper. Paper é uma ferramenta de design com canvas HTML/CSS, e o "Paper MCP" é um servidor local exposto por seu aplicativo desktop, permitindo que agentes de codificação como Claude Code, Cursor e Codex se conectem através do protocolo MCP. O núcleo é permitir que agentes de IA operem designs diretamente: Leitura: o agente pode capturar telas de design, exportar JSX, ler estruturas HTML/CSS; Escrita: o agente pode escrever código HTML de volta no canvas, gerar layouts e modificar conteúdo; 

+ OpenRouter: serviço unificado que oferece acesso a centenas de LLMs por meio de uma única API, gerenciando fallbacks e otimizando custos por requisição.

+ TensorFlow.js: biblioteca JavaScript para treinar e executar modelos de Aprendizado de Máquina no navegador web e em Node.js.

+ Transformers.js: versão em JavaScript/TypeScript equivalente à biblioteca Transformers da Hugging Face, permitindo executar modelos pré-treinados diretamente no ecossistema JS.

+ Tavily: o cliente oficial em JavaScript e TypeScript para Tavily Search, Extract, Crawl, Map, Research e Feedback.


## Criar Projeto

```bash
# instala a biblioteca do TensorFlow.js (pode precisar ter dependência aprovada no allowScripts do package.json)
npm install @tensorflow/tfjs-node
npm install @tensorflow/tfjs-node@4.22

# instala SDK do Cliente - encapsula a API OpenRouter com segurança de tipos e tipos gerados automaticamente. OpenRouter é serviço unificado que oferece acesso a centenas de LLMs por meio de uma única API.
npm install @openrouter/sdk
npm install @openrouter/sdk@1.5.237

# Estrutura
ia-config.ts
ia-validation.ts
ia-route.ts
ia-controller.ts
openrouter-resp-service.ts

# Instala o pacote principal de alto nível do LangChain.js (agentes, cadeias, utilitários e inicializadores como createAgent e initChatModel).
npm install langchain 
# Instala as abstrações base e interfaces fundamentais do ecossistema (mensagens, runnables, tools, esquemas e tipos compartilhados entre pacotes).
npm install @langchain/core
# Instala a integração oficial com a OpenRouter (como ChatOpenRouter), permitindo conectar modelos da OpenRouter ao LangChain.js.
npm install @langchain/openrouter
# instala o pacote deepagents do ecossistema LangChain (em JavaScript/TypeScript), que fornece um harness pronto para criar agentes mais complexos e autônomos (como createDeepAgent), construídos sobre o LangGraph.
npm install deepagents
# instala o pacote oficial unificado de integração do LangChain.js com modelos e serviços do Google (como Google AI Studio e Gemini Enterprise Agent Platform), substituindo os pacotes legados @langchain/google-genai e @langchain/google-vertexai para novos projetos.
npm install @langchain/google
# instalar o ambiente de execução de orquestração: execução durável, streaming, interação humana e persistência.
npm install @langchain/langgraph

# instala Tavily para acesso a internet (search, extract, crawl, map, research e feedback)
npm install @tavily/core


# Estrutura
langchain/factory.ts
langchain/graph.ts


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

# Roda o arquivo agents.ts com agente LangChain
node --env-file=.env src/ias/langchain/agents.ts

# para ver o link do site oficial ou repositório da biblioteca instalada no package.json (ex: deepagents)
npm view deepagents homepage repository

```


## IDEs (Integrated Development Environment — Ambiente de Desenvolvimento Integrado)

**Descrição**: é um ambiente construído para humanos escreverem, depurarem e compilarem código manualmente. Mesmo quando possui plugins de IA (como Copilot), a interface e o fluxo de trabalho são centrados no editor de texto, na árvore de arquivos e no terminal operados pelo desenvolvedor.

1. VsCode
2. WindSurf (baseado no VsCode)
3. Antigravity (baseado no VsCode): desenvolvida pela Google.
4. Intellij IDEA
5. Zed 


## ADEs (Agentic Development Environment — Ambiente de Desenvolvimento Agêntico)

**Descrição**: é uma evolução recente de ambientes projetados especificamente para orquestrar agentes autônomos de IA. Em vez de focar apenas na digitação linha a linha, a interface do ADE prioriza o gerenciamento de múltiplos agentes em paralelo, planejamento de tarefas, execução autônoma em terminais/sandboxes, revisão de diffs gerados por IA e integração nativa com protocolos de ferramentas (como MCP).

1. Cursor (baseado no VsCode)
2. [T3 Codes](https://t3.codes/pt-br);
3. [Codex](https://chatgpt.com/pt-BR/codex/);
4. [Cmux](https://cmux.com/pt-BR);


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
4. [MCP Playwright](https://playwright.dev/docs/intro);
5. [MCP Context7](https://context7.com/);
6. [MCP Langchain](https://docs.langchain.com/use-these-docs);
7. [Hugging Face](https://huggingface.co/);
8. [Ollama](https://ollama.com/);
9. [Machine Learning Compilation](https://mlc.ai/);
10. [Open Router](https://openrouter.ai/);
11. [Configuração de OpenRouter](https://openrouter.ai/docs/quickstart#using-the-client-sdks);
12. [Configuração de OpenRouter](https://openrouter.ai/docs/api/api-reference/responses/create-a-response);
13. [Ranking de modelos](https://openrouter.ai/models);
14. [Tensorflow.js](https://www.tensorflow.org/js?hl=pt-br);
15. [Transformers.js](https://huggingface.co/docs/transformers.js/index);
16. [LangChain.js](https://docs.langchain.com/oss/javascript/langchain/overview);
17. [DeepAgents LangChain.js](https://docs.langchain.com/oss/javascript/langchain/quickstart#deep-agents);
18. [Memória persistente para DeepAgents](https://docs.langchain.com/oss/javascript/deepagents/memory);
19. [Visão geral de DeepAgents](https://docs.langchain.com/oss/python/deepagents/overview);
20. [Repositório DeepAgents Langchain.js - v1.17.3](https://github.com/langchain-ai/deepagentsjs);
21. [Integrações do Google com Langchain](https://docs.langchain.com/oss/javascript/integrations/providers/google);
22. [Tavily - Conecte seu agente de IA à Web](https://docs.tavily.com/?ref_domain=www.google.com&landing=www.tavily.com%2F);
23. [Tavily - Início rápido](https://docs.tavily.com/sdk/javascript/quick-start?ref_domain=www.google.com&landing=www.tavily.com%2F);
24. [Tavily - repositório](https://github.com/tavily-ai/tavily-js);
25. [Tavily - npm](https://www.npmjs.com/package/tavily-mcp);