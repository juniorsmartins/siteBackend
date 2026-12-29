import { RESEARCH, TARGET_SOURCES, MAX_ITERATIONS } from "../constants/writer-constants.ts";
import { writerEvaluateNode } from "./nodes/writer-evaluate-node.ts";
import { makeResearchNode } from "./nodes/writer-research-node.ts";
import { StateGraph, START, END } from "@langchain/langgraph";
import { writerState } from "../states/writer-state.ts";
import { makeWriteNode } from "./nodes/writer-node.ts";

type State = typeof writerState.State;

// ROTEADOR 1 (nó 0): escolhe o pesquisador pela editoria. Não precisa de LLM.
function routeSection(state: State) {
    // Remove acentos e maiúsculas: "Política" vira "politica".
    const section = state.briefing.section.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
    if (section === "esportes") return "researchSports";
    if (section === "politica") return "researchPolitics";
    return "researchGeneral";
}

// ROTEADOR 2 (nó 3): decide se volta a pesquisar ou se já pode escrever.
function routeAfterEvaluation(state: State) {
    if (state.sources.length < TARGET_SOURCES && state.iterations < MAX_ITERATIONS) {
        return routeSection(state);  // volta ao mesmo pesquisador
    }
    return state.briefing.techniques.typeProduct === "opinion" ? "writeOpinion" : "writeNews";
}

export const writerOrchestrator = new StateGraph(writerState)
    .addNode("researchGeneral", makeResearchNode("geral"))
    .addNode("researchSports", makeResearchNode("esportes"))
    .addNode("researchPolitics", makeResearchNode("politica"))

    .addNode("evaluate", writerEvaluateNode)
    .addNode("writeNews", makeWriteNode("news"))
    .addNode("writeOpinion", makeWriteNode("opinion"))

    .addConditionalEdges(START, routeSection, [...RESEARCH])
    .addEdge("researchGeneral", "evaluate")
    .addEdge("researchSports", "evaluate")
    .addEdge("researchPolitics", "evaluate")

    .addConditionalEdges("evaluate", routeAfterEvaluation, [...RESEARCH, "writeNews", "writeOpinion"])
    .addEdge("writeNews", END)
    .addEdge("writeOpinion", END)

    .compile();
