import { StateSchema, MessagesValue, StateGraph, START, END } from "@langchain/langgraph";
import { buildCheckpointer } from "./memory.ts";
import { AGENT_ROUTES } from "./constants.ts";
import { routerDecisionNode } from "./nodes/router-decision-node.ts";
import { searchDatabaseNode } from "./nodes/search-database-node.ts";
import { searchWebNode } from "./nodes/search-web-node.ts";
import { searchAboutNode } from "./nodes/search-about-node.ts";
import { generateNode } from "./nodes/generate-node.ts";
import { persistDatabaseNode } from "./nodes/persist-database-node.ts";
import { z } from "zod";

// Estado do grafo:
// - messages: histórico acumulativo gerenciado pelo checkpointer via MessagesValue
// - campos de domínio: usados no roteamento, contexto e persistência em Answer
export const kortexStateSchema = new StateSchema({
  question: z.string().default(""),
  threadId: z.uuid(), 
  customerId: z.uuid().optional(),
  messages: MessagesValue, 
  route: z.enum(AGENT_ROUTES).optional(),
  context: z.string().default(""), 
  answer: z.string().default("")
});

const checkpointer = await buildCheckpointer()

// Montagem do grafo (roteamento condicional + buscas)
export const kortexGraph = new StateGraph(kortexStateSchema)

  // 1. Registro dos nós do pipeline
  .addNode("router", routerDecisionNode)
  .addNode("searchDatabase", searchDatabaseNode)
  .addNode("searchWeb", searchWebNode)
  .addNode("searchAbout", searchAboutNode)
  .addNode("generate", generateNode)
  .addNode("persistDatabase", persistDatabaseNode)

  // 2. Entrada no roteador
  .addEdge(START, "router")

  // 3. Roteamento condicional
  .addConditionalEdges("router", (state) => state.route ?? "direct", {
    db: "searchDatabase",
    web: "searchWeb",
    direct: "generate",
    about: "searchAbout"
  })

  // 4. Convergência das rotas com busca para o mesmo nó de geração
  .addEdge("searchDatabase", "generate")
  .addEdge("searchWeb", "generate")
  .addEdge("searchAbout", "generate")

  // 5. Persistência e encerramento comuns a todas as rotas
  .addEdge("generate", "persistDatabase")
  .addEdge("persistDatabase", END)
  .compile({ checkpointer });
