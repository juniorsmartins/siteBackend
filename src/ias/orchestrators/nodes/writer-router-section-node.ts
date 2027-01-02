import { writerState } from "../../states/writer-state.ts";

// ROTEADOR (nó 0): escolhe o pesquisador pela editoria. Não precisa de LLM.
export function routeSection(state: typeof writerState.State) {

    // Remove acentos e maiúsculas: "Política" vira "politica".
    const section = state.briefing.section.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

    if (section === "esportes") return "researchSports";
    if (section === "politica") return "researchPolitics";

    return "researchGeneral";
}