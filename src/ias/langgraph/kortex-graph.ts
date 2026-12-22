import { StateSchema, MessagesValue, StateGraph, START, END } from "@langchain/langgraph";
import { routerDecisionNode } from "./nodes/router-decision-node.ts";
import { searchDatabaseNode } from "./nodes/search-database-node.ts";
import { searchWebNode } from "./nodes/search-web-node.ts";
import { generateNode } from "./nodes/generate-node.ts";
import { persistDatabaseNode } from "./nodes/persist-database-node.ts";
import { z } from "zod";

// Estado do grafo:
// - messages: histórico acumulativo gerenciado pelo checkpointer via MessagesValue
// - campos de domínio: usados no roteamento, contexto e persistência em Answer
export const kortexStateSchema = new StateSchema({
  messages: MessagesValue, 
  question: z.string().default(""),
  threadId: z.string().default(""), // Guarda o UUID da conversa dentro da prancheta para que o último nó (persistMongoNode) saiba em qual threadId salvar o documento no AnswerModel do MongoDB.
  route: z.enum(["db", "web", "direct"]).optional(),
  context: z.string().default(""), // É a "bandeja de rascunho" onde o nó de busca (dbSearch ou webSearch) deposita as notícias ou resultados encontrados.
  answer: z.string().default("")
});

// Montagem do grafo (roteamento condicional + buscas)
export const kortexGraph = new StateGraph(kortexStateSchema)
  .addNode("router", routerDecisionNode)
  .addNode("searchDatabase", searchDatabaseNode)
  .addNode("searchWeb", searchWebNode)
  .addNode("generate", generateNode)
  .addNode("persistDatabase", persistDatabaseNode)
  .addEdge(START, "router")
  .addConditionalEdges("router", (state) => state.route ?? "direct", {
    db: "searchDatabase",
    web: "searchWeb",
    direct: "generate",
  })
  .addEdge("searchDatabase", "generate")
  .addEdge("searchWeb", "generate")
  .addEdge("generate", "persistDatabase")
  .addEdge("persistDatabase", END)
  .compile();
