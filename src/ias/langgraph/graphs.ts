import { StateSchema, MessagesValue, StateGraph, START, END } from "@langchain/langgraph";
import { buildCheckpointer } from "./memory.ts";
import { AGENT_ROUTES } from "./constants.ts";
import { routerDecisionNode } from "./nodes/router-decision-node.ts";
import { searchDbNode } from "./nodes/search-db-node.ts";
import { searchWebNode } from "./nodes/search-web-node.ts";
import { searchAboutNode } from "./nodes/search-about-node.ts";
import { generateNode } from "./nodes/generate-node.ts";
import { z } from "zod";

// Estado do grafo:
// - messages: histórico acumulativo gerenciado pelo checkpointer via MessagesValue
// - campos de domínio: usados no roteamento, contexto e persistência em Answer
export const stateSchema = new StateSchema({
  threadId: z.string(), 
  route: z.enum(AGENT_ROUTES).optional(),
  question: z.string().default(""),
  answer: z.string().default(""),
  customerId: z.uuid().optional(),
  context: z.string().default(""),
  messages: MessagesValue
});

const checkpointer = await buildCheckpointer();

// Montagem do grafo (roteamento condicional + buscas)
export const kortexGraph = new StateGraph(stateSchema)

  // 1. Registro dos nós do pipeline
  .addNode("router", routerDecisionNode)
  .addNode("searchDb", searchDbNode)
  .addNode("searchWeb", searchWebNode)
  .addNode("searchAbout", searchAboutNode)
  .addNode("generate", generateNode)
  // .addNode("persistDatabase", persistDatabaseNode)

  // 2. Entrada no roteador
  .addEdge(START, "router")

  // 3. Roteamento condicional
  .addConditionalEdges("router", (state) => state.route ?? "direct", {
    db: "searchDb",
    web: "searchWeb",
    about: "searchAbout",
    direct: "generate"
  })

  // 4. Convergência das rotas com busca para o mesmo nó de geração
  .addEdge("searchDb", "generate")
  .addEdge("searchWeb", "generate")
  .addEdge("searchAbout", "generate")

  // 5. Persistência e encerramento comuns a todas as rotas
  // .addEdge("generate", "persistDatabase")
  // .addEdge("persistDatabase", END)
  .addEdge("generate", END)
  .compile({ checkpointer });
