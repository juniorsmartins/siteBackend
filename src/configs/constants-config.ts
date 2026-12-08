export const EDITORIAS = [
    "geral",
    "política", 
    "esportes", 
    "entretenimento", 
    "tecnologia", 
    "saúde", 
    "economia", 
    "opinião", 
    "editorial", 
    "turismo", 
    "cultura",
    "polícia",
    "meio ambiente", 
    "internacional"
] as const;

export type Editoria = (typeof EDITORIAS)[number];

export const NEWS_RULES = Object.freeze({
    PAGINATION: {
        DEFAULT_PAGE: 1,
        NUM_PAGE_MAX: 1000,
        DEFAULT_LIMIT_ITEMS_PER_PAGE: 20,
        NUM_LIMIT_ITEMS_PER_PAGE_MAX: 50,
    },
    HAT: {
        MIN_LENGTH: 2,
        MAX_LENGTH: 20
    },
    TITLE: {
        MIN_LENGTH: 30,
        MAX_LENGTH: 100
    },
    SUBHEADLINE: {
        MIN_LENGTH: 100,
        MAX_LENGTH: 200
    },
    CONTENT: {
        MIN_LENGTH: 500,
        MAX_LENGTH: 3000
    },
    AUTHOR: {
        MIN_LENGTH: 2,
        MAX_LENGTH: 50
    },
    IMAGE_URL: {
        MIN_LENGTH: 5
    },
    IMAGE_CAPTION: {
        MIN_LENGTH: 5,
        MAX_LENGTH: 80
    },
    LINK_ORIGINAL: {
        MIN_LENGTH: 5
    },
    SECTION: {
        MIN_LENGTH: 2,
        MAX_LENGTH: 20
    }
});

export const SITE_CONFIG = Object.freeze ({
    NOME: "Kortex News",
    SLOGAN: "Jornalismo tecnológico da nova era",
    FUNDADOR: "Junior Martins",
    CARGO_FUNDADOR: "Fundador & Diretor Geral",
    EMAIL_REDACAO: "gajeiro.jor@gmail.com",
    LOCALIZACAO_PADRAO: "Cuiabá - Mato Grosso, Brasil",
    HORARIO_ATENDIMENTO: "Segunda a Sexta, das 08h às 17h"
});
