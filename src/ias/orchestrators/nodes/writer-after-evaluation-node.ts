import { TARGET_SOURCES, MAX_ITERATIONS } from "../../constants/writer-constants.ts";
import { writerState } from "../../states/writer-state.ts";
import { routeSection } from "./writer-router-section-node.ts";

// ROTEADOR (nó 3): decide se volta a pesquisar ou se já pode escrever.
export function routeAfterEvaluation(state: typeof writerState.State) {

    if (state.sources.length < TARGET_SOURCES && state.iterations < MAX_ITERATIONS) {
        return routeSection(state);  // volta ao mesmo pesquisador
    }
    
    return state.briefing.techniques.typeProduct === "opinion" ? "writeOpinion" : "writeNews";
}
