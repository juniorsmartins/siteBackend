# LangChain.js

**Deep Agents**: é uma plataforma que engloba agentes - planejamento, subagentes, ferramentas de sistema de arquivos e gerenciamento de contexto, tudo isso baseado no LangGraph.

**LangChain.js**: fornece ferramentas de código aberto e independentes de modelo para a criação de agentes. É um framework em JavaScript/TypeScript usado para construir aplicações com modelos de linguagem (LLMs), facilitando a integração com diferentes provedores de IA (como a própria OpenRouter), fontes de dados externas (bancos vetoriais, APIs, documentos) e o encadeamento de fluxos complexos em etapas (chains e agentes).

**LangGraph**: é uma estrutura de orquestração de baixo nível e um ambiente de execução para agentes de longa duração e com estado. Você define fluxos de trabalho como grafos de estado compartilhado, nós e arestas, e pode combinar etapas determinísticas com etapas orientadas por LLM no mesmo grafo.

    + State: um instantâneo compartilhado da aplicação. Geralmente um esquema tipado.
    + Nodes: funções que leem o estado, executam tarefas e retornam atualizações.
    + Edges: transições fixas ou condicionais que determinam o próximo nó.

    + Memory: memória de curto prazo (MongoDBSaver / PostgresSaver); memória de longo prazo (MongoDBStore / PostgresStore).
        - MongoDBSaver / PostgresSaver: usado para retomar contexto de conversa. Conversas dentro de uma thread.
        - MongoDBStore / PostgresStore: usado para armazenar preferências do usuário. Informações entre threads/sessões.

**LangSmith**: é a plataforma independente de framework para testar, implantar, monitorar e aprimorar seus agentes.


### Comandos
```bash
# Instala as abstrações base e interfaces fundamentais do ecossistema (mensagens, runnables, tools, esquemas e tipos compartilhados entre pacotes).
npm install @langchain/core

# instala o ambiente de execução de orquestração: execução durável, streaming, interação humana e persistência.
npm install @langchain/langgraph

# instala o pacote oficial unificado de integração do LangChain.js com modelos e serviços do Google.
npm install @langchain/

# instala e fornece um servidor de desenvolvimento local (servidor agente) que conecta seu agente ao LangSmith Studio. 
npx @langchain/langgraph-cli
# aciona o servidor agente para conectar seu agente ao LangSmith Studio. Precisa ter posto isso "langgraph:serve": "npx @langchain/langgraph-cli@latest dev" no scripts do package.json
npx @langchain/langgraph-cli dev

# Instala o checkpointer (persistência de curto prazo) e store (memória de longo prazo) do LangGraph baseados em PostgreSQL.
npm install @langchain/langgraph-checkpoint-postgres
# Instala o checkpointer e store do LangGraph baseados em MongoDB.
npm install @langchain/langgraph-checkpoint-mongodb

```

## Fluxo do Agente

START 
-> Nó 1 - Roteador de Intenção: Entender a pergunta e direcionar para pesquisa na Web ou no Banco de Dados
-> DBSearch (consultar no banco de dados) ou -> WebSearch (consultar na internet)
-> Gerar resposta 
-> Persistir resposta no banco de dados do Mongo
-> Responder o usuário
-> END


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
17. [Tavily - Conecte seu agente de IA à Web](https://docs.tavily.com/?ref_domain=www.google.com&landing=www.tavily.com%2F);
18. []();
19. []();
20. []();
21. []();

