import { MemorySaver, StateSchema, MessagesValue, StateGraph, START, END } from "@langchain/langgraph";
import { HumanMessage, SystemMessage, AIMessage } from "langchain";
import { llmModelChatGoogle, llmModelRouterChatGoogle } from "./models.ts";
import { escapeRegex } from "../../utils/general-utils.ts";
import { newsRepository } from "../../repositories/news-repository.ts";
import { searchWebWithGoogle } from "./tools.ts";
import { AnswerRepository } from "./answer-repository.ts";
import { z } from "zod";

// 1. Checkpointer em memória para manter histórico de checkpoints por thread_id
// (em produção/multi-instância, troque por um checkpointer persistente compatível)
const checkpointer = new MemorySaver();

// 2. Estado do grafo:
// - messages: histórico acumulativo gerenciado pelo checkpointer via MessagesValue
// - campos de domínio: usados no roteamento, contexto e persistência em Answer
const kortexStateSchema = new StateSchema({
  messages: MessagesValue, 
  question: z.string().default(""),
  conversationId: z.string(), // Guarda o UUID da conversa dentro da prancheta para que o último nó (persistMongoNode) saiba em qual conversationId salvar o documento no AnswerModel do MongoDB.
  route: z.enum(["db", "web"]).optional(),
  context: z.string().default(""), // É a "bandeja de rascunho" onde o nó de busca (dbSearch ou webSearch) deposita as notícias ou resultados encontrados.
  answer: z.string().default("")
});

// 3. Schema estruturado para forçar o roteador a escolher apenas "db" ou "web"
const routerDecisionSchema = z.object({
  route: z
    .enum(["db", "web"])
    .describe(
      "Use 'db' para perguntas sobre matérias/acervo interno do Kortex News; use 'web' para fatos recentes ou externos."
    ),
});

// 4. NÓ 1: Roteador de intenção
async function routerNode(state: typeof kortexStateSchema.State) {

  // Envolve o modelo para garantir retorno tipado conforme o schema Zod
  const structuredRouter = llmModelRouterChatGoogle.withStructuredOutput(routerDecisionSchema);

  // Enviamos a instrução de sistema + o histórico de mensagens da conversa
  const decision = await structuredRouter.invoke([
    new SystemMessage(
      "Você é o roteador do portal Kortex News. Analise a conversa e decida se a pergunta deve ser respondida consultando o banco de notícias interno ('db') ou pesquisando na internet ('web')."
    ),
    ...state.messages, // 
  ]);

  // Retorna APENAS os campos da prancheta que este nó altera
  return {
    route: decision.route,
  };
}

// Schema para refinar a pergunta em um termo/palavra-chave de busca no acervo
const searchKeywordSchema = z.object({
  keyword: z
    .string()
    .describe(
      "Termo curto ou palavra-chave principal para buscar no campo 'conteudo' das notícias (ex: 'inflação', 'eleições', 'juros'). Sem frases longas."
    ),
});

// 5. NÓ 2A: Busca no acervo interno (MongoDB via newsRepository)
// Refina a pergunta em palavra-chave e busca apenas no campo `conteudo`
async function dbSearchNode(state: typeof kortexStateSchema.State) {

  // 1. Refina a pergunta do usuário em um termo de busca curto
  const keywordExtractor = llmModelChatGoogle.withStructuredOutput(searchKeywordSchema);
  const { keyword } = await keywordExtractor.invoke([
    new SystemMessage(
      "Extraia apenas o termo ou palavra-chave mais relevante para buscar notícias no banco de dados."
    ),
    new HumanMessage(state.question),
  ]);

  // 2. Escapa caracteres especiais para evitar regex inválido/ReDoS
  const safeKeyword = escapeRegex(keyword.trim() || state.question.trim());

  // 3. Busca usando apenas o filtro de `conteudo` (mais abrangente)
  const [news] = await newsRepository.searchOffsetBased({
    filters: {
      conteudo: { $regex: safeKeyword, $options: "i" }
    },
    skipPage: 0,
    numLimitItemsPerPage: 3,
  });

  if (!news || news.length === 0) {
    return {
      context: `Nenhuma matéria encontrada no acervo para o termo "${keyword}".`,
    };
  }

  // 4. Formata um contexto enxuto para o nó de geração
  const formattedContext = news.map((news, index) =>
      `[${index + 1}] ${news.titulo} (${news.editoria})\nResumo: ${
        news.linhaFina ?? ""
      }\nTrecho: ${(news.conteudo ?? "").slice(0, 400)}`
    )
    .join("\n\n");

  return { context: formattedContext };
}

// Nó 2B: pesquisa externa via Google Search Grounding e preenche `state.context`
async function webSearchNode(state: typeof kortexStateSchema.State) {

  // 1. Sanitização da entrada
  const question = state.question.trim();
  if (!question) {
    return {context: "Pergunta vazia; nenhuma busca na web foi executada.",};
  }

  try {
    // 2. Executa a busca real via Google Search Grounding (em tools.ts)
    const { summary, sources } = await searchWebWithGoogle(question);

    // 3. Deduplicação de URLs para evitar links repetidos no prompt
    const uniqueSources = Array.from(new Map(sources.map((s) => [s.uri, s])).values());

    // 4. Montagem do bloco de referências
    const sourcesBlock = uniqueSources.length > 0
        ? "\n\nFontes:\n" + uniqueSources.map((s, idx) => `[${idx + 1}] ${s.title} - ${s.uri}`).join("\n")
        : "";

    // 5. Atualização parcial do estado compartilhado
    return {
      context: `${summary}${sourcesBlock}`.trim(),
    };

  } catch (error) {
    // 6. Resiliência: não derruba o grafo inteiro se a API externa falhar
    const message = error instanceof Error ? error.message : String(error);
    return {
      context: `Busca web indisponível no momento: (${message}).`,
    };
  }
}

// Helper para converter response.content em string com segurança
// (em alguns modelos/SDKs, content pode vir como array de blocos em vez de string pura)
function extractTextContent(content: unknown): string {
  if (typeof content === "string") {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part) {
          return String((part as { text?: unknown }).text ?? "");
        }
        return "";
      })
      .join("")
      .trim();
  }

  return content ? String(content).trim() : "";
}

// Nó 3: Gera a resposta editorial final usando histórico + contexto recuperado
async function generateNode(state: typeof kortexStateSchema.State) {

  const sourceLabel = state.route === "db"
      ? "Acervo interno do Kortex News (MongoDB)"
      : "Pesquisa externa na Web (Google Search)";

  // 1. Instrução editorial clara para manter o tom jornalístico e evitar invenções
  const systemPrompt = new SystemMessage(
    [
      "Você é o assistente editorial do portal Kortex News (jornalismo tecnológico).",
      "Responda sempre em português do Brasil (pt-BR), de forma clara, objetiva e verificável.",
      "Use o histórico da conversa para entender referências anteriores, mas priorize os fatos do contexto recuperado.",
      "Se o contexto indicar ausência de dados ou indisponibilidade da busca, informe isso com transparência em vez de inventar.",
    ].join(" ")
  );

  // 2. Mensagem de apoio com o contexto apurado pelo Nó 2A (db) ou Nó 2B (web)
  const contextMessage = new HumanMessage(
    `Fonte utilizada: ${sourceLabel}\nPergunta atual: ${state.question}\n\nContexto:\n${state.context || "Sem contexto adicional."}`
  );

  // 3. Invoca o modelo passando histórico + contexto
  const response = await llmModelChatGoogle.invoke([
    systemPrompt,
    ...state.messages,
    contextMessage,
  ]);

  const answerText = extractTextContent(response.content);

  // 4. Atualiza `answer` (para persistência/API) e anexa `AIMessage` (para o checkpointer)
  return {
    answer: answerText,
    messages: [new AIMessage(answerText)], // garante que o próximo turno da conversa tenha a resposta do assistente no histórico.
  };
}

// Nó 4: Persiste a resposta gerada no MongoDB vinculada ao UUID da conversa
async function persistMongoNode(state: typeof kortexStateSchema.State) {

  // Garante que o `model` seja sempre uma string não vazia (exigido pelo schema)
  const modelName = state.route === "db"
      ? "google-or-openrouter-db"
      : "google-search-grounding";

  await AnswerRepository.create({
    conversationId: state.conversationId,
    question: state.question,
    route: state.route ?? "web",
    context: state.context,
    answer: state.answer,
    model: modelName,
  } as any);

  // Como você removeu `savedId` do estado, este nó não precisa alterar campos do grafo
  return {};
}


// 7. Montagem parcial do grafo (roteamento condicional + buscas)
export const kortexGraph = new StateGraph(kortexStateSchema)
  .addNode("router", routerNode)
  .addNode("dbSearch", dbSearchNode)
  .addNode("webSearch", webSearchNode)
  .addNode("generate", generateNode)
  .addNode("persistMongo", persistMongoNode)
  .addEdge(START, "router")
  .addConditionalEdges("router", (state) => state.route ?? "web", {
    db: "dbSearch",
    web: "webSearch",
  })
  .addEdge("dbSearch", "generate")
  .addEdge("webSearch", "generate")
  .addEdge("generate", "persistMongo")
  .addEdge("persistMongo", END)
  .compile({ checkpointer });

// Define o nó do LLM que será usado no grafo de agentes. 
// Recebe o estado atual, invoca o modelo de chat e retorna a resposta junto com o número de chamadas ao LLM.
// const llmCall: GraphNode<typeof stateSchema> = async (state) => {
//   const response = await modelChatGoogle.invoke([
//     new SystemMessage("Você é um jornalista sênior, com experiência em jornal impresso e portais de notícia, com especialização em Web Jornalismo."),
//     ...state.messages,
//   ]);
//   return {
//     messages: [response],
//     llmCalls: 1,
//   };
// };

// export const stateGraph = new StateGraph(stateSchema)
//   .addNode("mock_llm", llmCall) // Adiciona o nó do LLM ao grafo
//   .addEdge(START, "mock_llm") // Adiciona a aresta do início para o nó do LLM
//   .addEdge("mock_llm", END) // Adiciona a aresta do nó do LLM para o fim do grafo
//   .compile(); // Compila o grafo de estados



// const GraphState = z.object({
//     messages: withLangGraph(z.custom<BaseMessage[]>(), MessagesZodMeta),
//     output: z.string(),
//     command: z.enum([ 'uppercase', 'lowercase', 'unknown'])
// });

// export type GraphState = z.infer<typeof GraphState>;

// export function buildGraph() {
//     const workflow = new StateGraph({
//         stateSchema: GraphState
//     })

//     .addNode("identifyIntent", (state: GraphState) => {
//         return {
//             ...state
//         }
//     })

//     .addEdge(START, "identifyIntent")
//     .addEdge("identifyIntent", END)

//     return workflow.compile();
// }