import { MemorySaver, StateSchema, MessagesValue, StateGraph, START, END } from "@langchain/langgraph";
import { z } from "zod";
import { routerDecisionNode, dbSearchNode, webSearchNode, generateNode, persistMongoNode } from "./nodes.ts";

// Checkpointer em memória para manter histórico de checkpoints por thread_id
// (em produção/multi-instância, troque por um checkpointer persistente compatível)
const checkpointer = new MemorySaver();

// Estado do grafo:
// - messages: histórico acumulativo gerenciado pelo checkpointer via MessagesValue
// - campos de domínio: usados no roteamento, contexto e persistência em Answer
export const kortexStateSchema = new StateSchema({
  messages: MessagesValue, 
  question: z.string().default(""),
  threadId: z.string().default(""), // Guarda o UUID da conversa dentro da prancheta para que o último nó (persistMongoNode) saiba em qual threadId salvar o documento no AnswerModel do MongoDB.
  route: z.enum(["db", "web"]).optional(),
  context: z.string().default(""), // É a "bandeja de rascunho" onde o nó de busca (dbSearch ou webSearch) deposita as notícias ou resultados encontrados.
  answer: z.string().default("")
});

// Montagem do grafo (roteamento condicional + buscas)
export const kortexGraph = new StateGraph(kortexStateSchema)
  .addNode("router", routerDecisionNode)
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
