export const TYPE_PRODUCT_ENUM = Object.freeze({
    NEWS: 'news',
    REPORTAGE: 'reportage',
    INTERVIEW: 'interview',
    OPINION: 'opinion'
});

export const TYPE_LEAD_ENUM = Object.freeze({
    CLASSIC: 'classic',
    QUOTE: 'quote'
});

export const TYPE_TEXT_ENUM = Object.freeze({
    INVERTED_PYRAMID: "inverted_pyramid",
    PYRAMID: "pyramid"
});

export const PUBLISHING_PLATFORM_ENUM = Object.freeze({
    WEB: 'web',
    NEWSPAPER: 'newspaper',
    MAGAZINE: 'magazine'
});

export const RESEARCH_BY_SECTION = ["researchGeneral", "researchSports", "researchPolitics"] as const; // opções válidas de nós de pesquisa
export const TARGET_SOURCES = 6;  // meta de links aprovados
export const MAX_ITERATIONS = 2;   // limite de rodadas de pesquisa

// Traduz as opções do formulário em instruções claras para o modelo.
export const LEAD = {
    classic: "Lead clássico: responda o quê, quem, quando, onde, como e por quê.",
    quote: "Lead de citação: abra com uma das citações do briefing.",
};

export const STRUCTURE = {
    inverted_pyramid: "Pirâmide invertida: do mais importante ao menos importante.",
    pyramid: "Pirâmide normal: construa o contexto e deixe o desfecho para o fim.",
};