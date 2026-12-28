import { StateSchema, MessagesValue, StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { writerState } from "../states/writer-state.ts";
import { writerEnrichNode } from "./nodes/writer-enrich-node.ts";

export const writerOrchestrator = new StateGraph(writerState)
    .addNode("writerEnrichNode", writerEnrichNode)
    
    .addEdge(START, "writerEnrichNode")
    .addEdge("writerEnrichNode", END)
    .compile();