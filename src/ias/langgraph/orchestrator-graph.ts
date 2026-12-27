import { StateSchema, MessagesValue, StateGraph, START, END } from "@langchain/langgraph";
import { buildCheckpointer, buildStore } from "./memory.ts";
import { AGENT_ROUTES } from "./constants.ts";
import { routerDecisionNode } from "./nodes/router-decision-node.ts";
import { searchDbNode } from "./nodes/search-db-node.ts";
import { searchWebNode } from "./nodes/search-web-node.ts";
import { searchAboutNode } from "./nodes/search-about-node.ts";
import { generateNode } from "./nodes/generate-node.ts";
import { z } from "zod";

export const stateSchema = new StateSchema({
  userId: z.string().optional(),
  threadId: z.string(), 
  route: z.enum(AGENT_ROUTES).optional(),
  question: z.string().default(""),
  answer: z.string().default(""),
  context: z.string().default(""),
  messages: MessagesValue
});

const checkpointer = await buildCheckpointer();
const store = await buildStore();

export const kortexGraph = new StateGraph(stateSchema)

  .addNode("router", routerDecisionNode)
  .addNode("searchDb", searchDbNode)
  .addNode("searchWeb", searchWebNode)
  .addNode("searchAbout", searchAboutNode)
  .addNode("generate", generateNode)

  .addEdge(START, "router")
  .addConditionalEdges("router", (state) => state.route ?? "direct", {
    db: "searchDb",
    web: "searchWeb",
    about: "searchAbout",
    direct: "generate"
  })
  .addEdge("searchDb", "generate")
  .addEdge("searchWeb", "generate")
  .addEdge("searchAbout", "generate")
  .addEdge("generate", END)
  .compile({ checkpointer, store });
