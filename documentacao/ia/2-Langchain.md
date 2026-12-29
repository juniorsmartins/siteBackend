# LangChain.js

**Deep Agents**: é uma plataforma que engloba agentes - planejamento, subagentes, ferramentas de sistema de arquivos e gerenciamento de contexto, tudo isso baseado no LangGraph.

**LangChain.js**: fornece ferramentas de código aberto e independentes de modelo para a criação de agentes. É um framework em JavaScript/TypeScript usado para construir aplicações com modelos de linguagem (LLMs), facilitando a integração com diferentes provedores de IA (como a própria OpenRouter), fontes de dados externas (bancos vetoriais, APIs, documentos) e o encadeamento de fluxos complexos em etapas (chains e agentes).

**LangGraph**: é uma estrutura de orquestração de baixo nível e um ambiente de execução para agentes de longa duração e com estado. Você define fluxos de trabalho como grafos de estado compartilhado, nós e arestas, e pode combinar etapas determinísticas com etapas orientadas por LLM no mesmo grafo.

    + State: um instantâneo compartilhado da aplicação. Geralmente um esquema tipado.
    + Nodes: funções que leem o estado, executam tarefas e retornam atualizações.
    + Edges: transições fixas ou condicionais que determinam o próximo nó.

    + Memory: memória de curto prazo (MongoDBSaver / PostgresSaver); memória de longo prazo (MongoDBStore / PostgresStore).
        - MongoDBSaver / PostgresSaver: usado para retomar contexto de conversa. Conversas dentro de uma thread.
            - Tipos: por invocação, por tópico e sem estado.
                - Por invocação: Cada chamada começa do zero e herda o ponteiro de verificação da chamada pai para suportar interrupções e execução persistente dentro de uma única chamada.
                - Por tópico: O estado se acumula ao longo das chamadas na mesma thread. Cada chamada continua de onde a anterior parou.
                - Sem estado: Sem nenhum ponto de verificação — executa como uma chamada de função simples. Sem interrupções ou execução persistente.
        - MongoDBStore / PostgresStore: usado para armazenar preferências do usuário. Informações entre threads/sessões.
            - Tipos: semântica, episódica e procedimental.
                - Semântica: a memória semântica , tanto em humanos quanto em agentes de IA, envolve a retenção de fatos e conceitos específicos. Em humanos, pode incluir informações aprendidas na escola e a compreensão de conceitos e suas relações. Para agentes de IA, a memória semântica é frequentemente usada para personalizar aplicativos, lembrando fatos ou conceitos de interações passadas.
                    - Perfil: as memórias podem ser um único "perfil" continuamente atualizado, contendo informações bem definidas e específicas sobre um usuário, organização ou outra entidade. Um perfil geralmente é apenas um documento JSON com vários pares de chave-valor que você selecionou para representar seu domínio.
                    - Coleção: as memórias podem ser uma coleção de documentos que são continuamente atualizados e ampliados ao longo do tempo. Cada memória individual pode ter um escopo mais restrito e ser mais fácil de gerar, o que significa que é menos provável que você perca informações ao longo do tempo. É mais fácil para um LLM gerar novos objetos para novas informações do que conciliar novas informações com um perfil existente. Como resultado, uma coleção de documentos tende a levar a uma maior recuperação de informações posteriormente .
                - Episódica: a memória episódica , tanto em humanos quanto em agentes de IA, envolve a recordação de eventos ou ações passadas. O artigo da CoALA define isso bem: fatos podem ser registrados na memória semântica, enquanto experiências podem ser registradas na memória episódica. Para agentes de IA, a memória episódica é frequentemente usada para ajudar o agente a lembrar como realizar uma tarefa.
                - Procedimental: a memória procedural , tanto em humanos quanto em agentes de IA, envolve a memorização das regras utilizadas para executar tarefas. Em humanos, a memória procedural é como o conhecimento internalizado de como realizar tarefas, como andar de bicicleta por meio de habilidades motoras básicas e equilíbrio. 
            - Métodos: caminho principal (in the hot path) e segundo plano (in the background).

**LangSmith**: é a plataforma independente de framework para testar, implantar, monitorar e aprimorar seus agentes.

### Comandos
```bash
# Instala as abstrações base e interfaces fundamentais do ecossistema (mensagens, runnables, tools, esquemas e tipos compartilhados entre pacotes).
npm install @langchain/core

# instala o ambiente de execução de orquestração: execução durável, streaming, interação humana e persistência.
npm install @langchain/langgraph

# instala o pacote oficial unificado de integração do LangChain.js com modelos e serviços do Google.
npm install @langchain/

# instala a CLI oficial de desenvolvimento/operação do LangGraph como dependência de desenvolvimento. Subir ambiente local do grafo: permite rodar um servidor local de desenvolvimento para testar seus grafos (como o kortexGraph) com hot reload e inspeção de estado/threads. (adiciona esse script no package.json: "langgraph:serve": "langgraphjs dev")
npm install -D @langchain/langgraph-cli
# aciona o servidor do LangSmith
npm run langgraph:serve

# Instala o checkpointer (persistência de curto prazo) e store (memória de longo prazo) do LangGraph baseados em PostgreSQL.
npm install @langchain/langgraph-checkpoint-postgres
# Instala o checkpointer e store do LangGraph baseados em MongoDB.
npm install @langchain/langgraph-checkpoint-mongodb
```


## Fluxo de Agentes

1) **CHAT** (sem fluxograma em anexo)
```text
-> START 
-> Nó 1 - Roteador de Intenção: entende a pergunta e direciona 
-> Nó 2A - searchDb (consultar no banco de dados) ou 
-> Nó 2B - searchWeb (consultar na internet) ou 
-> Nó 2C - searchAbout (consultar RAG)
-> Nó 3 - Gerar resposta para o usuário
-> END
```

2) **WRITER AGENT**
```text
-> START 
-> Nó 0 - Roteador de Intenção: direciona conforme a 'section'
-> Nó 1-geral - Pesquisa web generalizada para 'section' geral (default)
-> Nó 1-esportes - Pesquisa web especializada para 'section' esportes
-> Nó 1-politica - Pesquisa web especializada para 'section' política
-> Nó 2 - Avaliador de profundidade e relevância da pesquisa. Dirá se os nós de pesquisa fizeram um bom trabalho e direcionar para o próximo nó ou mandar voltar para complementar a pesquisa. Os nós de pesquisa precisam entregar 10 links com informações (há um responseFormat pra isso). O avaliador pegará os 10 e decidirá quais são relevantes e, se algum não for bom, retirará ele e devolverá os 9 para o respectivo nó de pesquisa complementar. Esse loop terá o máximo de 5 interações, caso contrário pode avançar mesmo sem ter atingido a meta de 10 links com informações.  
-> Nó 3 - Roteador de Intenção: direciona conforme a 'technique' de 'product'
-> Nó 4-news - Escreve texto no formato de notícia (default)
-> Nó 4-opinion - Escreve texto no formato de artigo de opinião
-> END
```

Print do LangSmith    
<img src="../imgs/writer-orchestrator.png" alt="fluxo do writer-orchestrator" width="500" />

Print do Draw.io  
<img src="../imgs/writer.png" alt="fluxo do writer-orchestrator" width="500" />

## Referências

1. [LangChain.js](https://docs.langchain.com/oss/javascript/langchain/overview);
2. [DeepAgents LangChain.js](https://docs.langchain.com/oss/javascript/langchain/quickstart#deep-agents);
3. [Memória persistente para DeepAgents](https://docs.langchain.com/oss/javascript/deepagents/memory);
4. [Visão geral de DeepAgents](https://docs.langchain.com/oss/python/deepagents/overview);
5. [Repositório DeepAgents Langchain.js - v1.17.3](https://github.com/langchain-ai/deepagentsjs);
6. [Integrações do Google com Langchain](https://docs.langchain.com/oss/javascript/integrations/providers/google);
7. [Visão Geral Langgraph.js](https://docs.langchain.com/oss/javascript/langgraph/overview);
8. [Langgraph.js - API Reference](https://langchain-ai.github.io/langgraphjs/reference/);
9. [Langgraph.js - Modelos](https://docs.langchain.com/oss/javascript/langchain/models#google-gemini);
10. [LangSmith Studio](https://docs.langchain.com/oss/javascript/langchain/studio);
11. [LangSmith Studio - configuração do langgraph.json](https://docs.langchain.com/langsmith/cli#configuration-file);
12. [Visão Geral da Memória](https://docs.langchain.com/oss/javascript/concepts/memory#long-term-memory);
13. [LangGraph - memória](https://docs.langchain.com/oss/javascript/langgraph/add-memory#postgres);
14. [LangGraph - memória de curto prazo](https://docs.langchain.com/oss/javascript/integrations/memory/mongodb-short-term-memory);
15. [LangGraph - memória de longo prazo](https://docs.langchain.com/oss/javascript/integrations/memory/mongodb-long-term-memory);
16. [MongoDB Atlas](https://www.mongodb.com/pt-br/docs/atlas/);
17. [LangGraph - Memória em subgraphs](https://docs.langchain.com/oss/javascript/langgraph/use-subgraphs);
18. [LangGraph - workflows](https://docs.langchain.com/oss/javascript/langgraph/workflows-agents);
19. [LangGraph - persistência](https://docs.langchain.com/oss/javascript/langgraph/persistence);
20. [LangGraph - store](https://docs.langchain.com/oss/javascript/langgraph/stores);
21. [Definir e atualizar estado - StateSchema](https://docs.langchain.com/oss/javascript/langgraph/graph-api-state);

22. []();
23. []();
24. []();
25. []();
26. []();
27. []();

