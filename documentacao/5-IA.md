# IA Aplicada

**Descrição**:

MCPs, modelos locais de IA, treinamento com Tensorflow.js, RAG, Transformers.js, LongChain.js

## Conceitos

**LLMs (Large Language Model)**:

**GPT (Generative Pre-Trained Transformer)**:

    **Generative (gerador)**: gera texto token por token.
    **Pre-trained (pré-treinado)**: treinado com quantidade enorme de texto para aprender padrões da linguagem. 
    **Transformer**: é a arquitetura famosa por conseguir prestar atenção em partes importantes do texto (attention).

**Tokenização**: 

**Embeddings**: é transformar um texto em um vetor numérico (um array de floats). Embeddings representam palavras como vetores, e a posição desses vetores é moldada pelo contexto semântico: palavras que aparecem em contextos parecidos, ficam próximas. Os Embeddings capturam similaridade e relacionamento, assim textos com significados parecidos ficam próximos. Os Embeddings colocam palavras/tokens no espaço numérico com semântica. 

**Transformer**: processa contexto. É o cérebro do LLM. Transformer pega os vetores e cria versões contextualizadas.

**Temperature**: controla o grau de aleatoriedade na seleção de tokens. Temperaturas mais altas podem levar a resultados mais aleatórios e temperaturas mais baixas para resultados mais determinísticos (método Greedy - escolhe sempre o token mais provável). O temperature ajusta o grau de aleatoriedade (não pode ser confundido com criatividade humana) ou variação estatística.

**Top-K**: limita a quantidade de resultados.

**Top-P**: 

**Sampling**: 

**MCP**: O Model Context Protocol (MCP) é um padrão aberto que permite aos desenvolvedores criar conexões bidirecionais seguras entre suas fontes de dados e ferramentas de IA. A arquitetura é simples: os desenvolvedores podem expor seus dados por meio de servidores MCP ou criar aplicativos de IA (clientes MCP) que se conectam a esses servidores.

**MCP Playwright**: o Playwright Test é um framework de testes de ponta a ponta para aplicações web modernas. Permite a automação web para testes, criação de scripts e agentes de IA. E pode ser usado para navegar e fazer tarefas em sites (ex: preencher formulários, encontrar informações e etc). 

**MCP Context7**: o Context7 traz documentação e exemplos de código atualizados e específicos da versão diretamente para o seu agente de codificação de IA. Isso significa que você não terá mais código desatualizado ou APIs confusas.

**Open Router**: o OpenRouter oferece acesso a centenas de modelos de IA por meio de um único endpoint de API. Ele lida automaticamente com alternativas e escolhe a opção mais econômica para cada solicitação.

**RAG (Retrieval-Augmented Generation)**: é uma técnica de Inteligência Artificial que combina a busca de informações em fontes de dados externas com o poder de geração de texto de modelos de linguagem (LLMs). Em vez de depender apenas do conhecimento prévio no qual o modelo foi treinado, o RAG primeiro busca dados relevantes ou atualizados (em documentos, bancos de dados ou na web) e os fornece como contexto para a IA gerar uma resposta mais precisa, correta e fundamentada.

**Fine-tuning**: é quando você pega um modelo já treinado e faz um treinamento adicional nele, usando exemplos do seu domínio, para ajustar os pesos do modelo. 

**Tensorflow.js**: é uma biblioteca JavaScript para treinamento e implantação de modelos de aprendizado de máquina no navegador da Web e no Node.js.

**Transformers.js**: foi projetado para ser funcionalmente equivalente à biblioteca Transformers do Hugging Face em Python, o que significa que você pode executar os mesmos modelos pré-treinados usando uma API muito semelhante. Esses modelos suportam tarefas comuns em diferentes modalidades.

**LangChain.js**: é a versão em JavaScript/TypeScript do framework LangChain. Trata-se de uma biblioteca open-source voltada para facilitar a construção de aplicações baseadas em Inteligência Artificial e Modelos de Linguagem (LLMs), permitindo integrar modelos (como os da OpenAI, Google, Anthropic), conectar fontes de dados externas (bancos vetoriais, documentos, APIs) e encadear ações complexas em ambientes web e Node.js.


## Projeto

```bash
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


### Prompts 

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
  6. O frontend nunca pode acessar diretamente o banco de dados. 
  7. Toda entrada do usuário deve ser sanitizada e validada.
</constraints>

<task>
  Analise meu endpoint de deletar (/api/v1/news/:id) e me diga quais melhorias devo fazer para deixá-lo no padrão de boas práticas, princípios e segurança. 
</task>

<response-format>
  - Responda em português do Brasil (pt-br).
  - Sempre informe em qual documentação foi encontrada a solução e, se for possível, mostre o link para essa documentação.
  - Sempre explique o código e acrescente comentários para facilitar a compreensão.
  - Responda em tom objetivo e prestativo.
</response-format>
```


## Referências

1. [Introdução ao Protocolo de Contexto do Modelo - MCP](https://www.anthropic.com/news/model-context-protocol);
2. [Construa um servidor MCP](https://modelcontextprotocol.io/docs/2026-07-28/develop/build-server);
3. [Playwright](https://playwright.dev/docs/intro);
4. [Context7](https://context7.com/);
5. [Hugging Face](https://huggingface.co/);
6. [Ollama](https://ollama.com/);
7. [Machine Learning Compilation](https://mlc.ai/);
8. [Open Router](https://openrouter.ai/);
9. [Tensorflow.js](https://www.tensorflow.org/js?hl=pt-br);
10. [Transformers.js](https://huggingface.co/docs/transformers.js/index);
11. [LangChain.js](https://docs.langchain.com/oss/javascript/langchain/overview);
12. []();
13. []();
14. []();
15. []().
