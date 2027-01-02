import { RESEARCH_BY_SECTION } from "../constants/writer-constants.ts";
import { writerEvaluateNode } from "./nodes/writer-evaluate-node.ts";
import { makeResearchNode } from "./nodes/writer-research-node.ts";
import { StateGraph, START, END } from "@langchain/langgraph";
import { writerState } from "../states/writer-state.ts";
import { makeWriteNode } from "./nodes/writer-node.ts";
import { routeSection } from "./nodes/writer-router-section-node.ts";
import { routeAfterEvaluation } from "./nodes/writer-after-evaluation-node.ts";

export const writerOrchestrator = new StateGraph(writerState)
    .addNode("researchGeneral", makeResearchNode("geral"))
    .addNode("researchSports", makeResearchNode("esportes"))
    .addNode("researchPolitics", makeResearchNode("politica"))
    .addNode("evaluate", writerEvaluateNode)
    .addNode("writeNews", makeWriteNode("news"))
    .addNode("writeOpinion", makeWriteNode("opinion"))

    .addConditionalEdges(START, routeSection, [...RESEARCH_BY_SECTION]) // escolhe o pesquisador inicial com base na editoria
    .addEdge("researchGeneral", "evaluate")
    .addEdge("researchSports", "evaluate")
    .addEdge("researchPolitics", "evaluate")

    .addConditionalEdges("evaluate", routeAfterEvaluation, [...RESEARCH_BY_SECTION, "writeNews", "writeOpinion"]) // decide se volta a pesquisar ou se já pode escrever
    .addEdge("writeNews", END)
    .addEdge("writeOpinion", END)

    .compile();
