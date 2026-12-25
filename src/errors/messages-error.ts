import { NEWS_RULES, NEWS_RULES_SEARCH } from "../constants/news-constants.ts"; 
import { CONTACT_RULES } from "../constants/contact-constants.ts"; 
import { CUSTOMER_RULES } from "../constants/customer-constants.ts"; 
import { FILE_RULES } from "../configs/file-config.ts"; 

export const MESSAGES_ERROR = Object.freeze({

    GENERAL: {
        DATA_VALIDATION_ERRORS: "Erros de validação de dados.",
        INVALID_ID: "ID em formato inválido.",
        INTERNAL_ERROR: "Ocorreu um erro interno no servidor. Tente novamente mais tarde."
    },

    AUTHENTICATION: {
        INVALID_CREDENTIALS: "Não autenticado! Email ou senha inválidos.",
        JWT_SECRET_NOT_CONFIGURED: "JWT_SECRET não configurado.",
        JWT_EXPIRES_IN_NOT_CONFIGURED: "JWT_EXPIRES_IN não configurado.",
        JWT_TOKEN_MISSING: "JWT token não fornecido.",
        JWT_TOKEN_INVALID: "JWT token inválido."
    },

    AUTHORIZATION: {
        NOT_AUTHORIZED_ACCESS: "Não autorizado acesso ao recurso. Proibido por falta de permissão."
    },

    PAGINATION: {
        NUM_PAGE_MUST_BE_INTEGER: "numPage deve ser número inteiro.",
        NUM_PAGE_MUST_BE_GREATER_THAN_ZERO: "numPage deve ser um número maior que 0.",
        NUM_PAGE_MAX: (max = NEWS_RULES.PAGINATION.NUM_PAGE_MAX) => `numPage deve ser no máximo ${max}.`,
        
        NUM_LIMIT_ITEMS_PER_PAGE_MUST_BE_INTEGER: "numLimitItemsPerPage deve ser número inteiro.",
        NUM_LIMIT_ITEMS_PER_PAGE_MUST_BE_GREATER_THAN_ZERO: "numLimitItemsPerPage deve ser um número maior que 0.",
        NUM_LIMIT_ITEMS_PER_PAGE_MAX: (max = NEWS_RULES.PAGINATION.NUM_LIMIT_ITEMS_PER_PAGE_MAX) => `numLimitItemsPerPage deve ser no máximo ${max}.`
    },

    FILE: {
        UPLOAD: {
            FILE_TYPE_NOT_ALLOWED: (tps = FILE_RULES.ALLOWED_MIME_TYPES) => `Tipo de arquivo não permitido! Os tipos permitidos são: ${tps.join(', ')}`,
            FILE_TOO_LARGE: (max = FILE_RULES.MAX_SIZE_BYTES) => `O arquivo é muito grande. O tamanho máximo permitido é ${max} bytes.`,
            FILE_REQUIRED: "Arquivo não enviado!"
        }
    },

    IA: {
        MANDATORY_ENVIRONMENT_VARIABLE: (variable: string) => `Variável de ambiente obrigatória não definida: ${variable}.`,
        AGENT: {
            BUILD_ERROR: "Erro ao construir o agente.",
        },
        NODES: {
            ABOUT_NOT_FOUND: "Nenhuma informação institucional encontrada no banco de dados.",
            ABOUT_UNAVAILABLE: "Não foi possível carregar os dados institucionais no momento.",
            WEB_SEARCH_UNAVAILABLE: "Não foi possível realizar a pesquisa na Web no momento.",
            DB_SEARCH_UNAVAILABLE: "A busca no acervo está indisponível no momento.",
            NO_REFERENCE_FOUND_IN_DATABASE: (term: string) => `Nenhuma referência encontrada no banco de dados para o termo: ${term}.`,
            NO_GENERATED_ANSWER: "Não foi possível gerar uma resposta agora. Tente novamente mais tarde.",
            NO_CONTEXT_NEEDED: "Não houve necessidade de buscar contexto.",
            QUESTION_NOT_PROVIDED: "A pergunta não foi fornecida.",
            KEYWORD_NOT_PROVIDED: "A palavra-chave não foi fornecida."
        },
        TOOLS: {
            TAVILY_LIMIT_REACHED: "Atingido limite de uso do Tavily.",
            TAVILY_SEARCH_ERROR: (message: unknown) => `Erro na pesquisa do Tavily: ${message}.`
        }
    },

    NEWS: {
        NOT_FOUND: "Notícia não encontrada.", 
        FIELD_HAT_MIN_CARACTERES: (min = NEWS_RULES.HAT.MIN_LENGTH) => `O chapéu deve ter no mínimo ${min} caracteres.`,
        FIELD_HAT_MAX_CARACTERES: (max = NEWS_RULES.HAT.MAX_LENGTH) => `O chapéu deve ter no máximo ${max} caracteres.`,
        FIELD_TITLE_MIN_CARACTERES: (min = NEWS_RULES.TITLE.MIN_LENGTH) => `O título deve ter no mínimo ${min} caracteres.`,
        FIELD_TITLE_MAX_CARACTERES: (max = NEWS_RULES.TITLE.MAX_LENGTH) => `O título deve ter no máximo ${max} caracteres.`,
        FIELD_TITLE_REQUIRED: "O título é obrigatório.",
        FIELD_SUBHEADLINE_MIN_CARACTERES: (min = NEWS_RULES.SUBHEADLINE.MIN_LENGTH) => `O subtítulo deve ter no mínimo ${min} caracteres.`,
        FIELD_SUBHEADLINE_MAX_CARACTERES: (max = NEWS_RULES.SUBHEADLINE.MAX_LENGTH) => `O subtítulo deve ter no máximo ${max} caracteres.`,
        FIELD_CONTENT_MIN_CARACTERES: (min = NEWS_RULES.CONTENT.MIN_LENGTH) => `O conteúdo deve ter no mínimo ${min} caracteres.`,
        FIELD_CONTENT_MAX_CARACTERES: (max = NEWS_RULES.CONTENT.MAX_LENGTH) => `O conteúdo deve ter no máximo ${max} caracteres.`,
        FIELD_AUTHOR_MIN_CARACTERES: (min = NEWS_RULES.AUTHOR.MIN_LENGTH) => `O autor deve ter no mínimo ${min} caracteres.`,
        FIELD_AUTHOR_MAX_CARACTERES: (max = NEWS_RULES.AUTHOR.MAX_LENGTH) => `O autor deve ter no máximo ${max} caracteres.`,
        FIELD_IMAGE_URL_MIN_CARACTERES: (min = NEWS_RULES.IMAGE_URL.MIN_LENGTH) => `A URL da imagem deve ter no mínimo ${min} caracteres.`,
        FIELD_IMAGE_CAPTION_MIN_CARACTERES: (min = NEWS_RULES.IMAGE_CAPTION.MIN_LENGTH) => `A legenda da imagem deve ter no mínimo ${min} caracteres.`,
        FIELD_IMAGE_CAPTION_MAX_CARACTERES: (max = NEWS_RULES.IMAGE_CAPTION.MAX_LENGTH) => `A legenda da imagem deve ter no máximo ${max} caracteres.`,
        FIELD_LINK_ORIGINAL_MIN_CARACTERES: (min = NEWS_RULES.LINK_ORIGINAL.MIN_LENGTH) => `O link original deve ter no mínimo ${min} caracteres.`,
        FIELD_SECTION_MIN_CARACTERES: (min = NEWS_RULES.SECTION.MIN_LENGTH) => `A editoria deve ter no mínimo ${min} caracteres.`,
        FIELD_SECTION_MAX_CARACTERES: (max = NEWS_RULES.SECTION.MAX_LENGTH) => `A editoria deve ter no máximo ${max} caracteres.`,
        FIELD_SECTION_INVALID: (valids: readonly string[]) =>  `A editoria selecionada é inválida. Valores válidos: ${valids.join(', ')}`,
        SEARCH: {
            FIELD_TITLE_MIN_LENGTH: (min = NEWS_RULES_SEARCH.TITLE.MIN_LENGTH) => `O título deve ter no mínimo ${min} caracteres.`,
            FIELD_SUBHEADLINE_MIN_LENGTH: (min = NEWS_RULES_SEARCH.SUBHEADLINE.MIN_LENGTH) => `O subtítulo deve ter no mínimo ${min} caracteres.`
        }
    },

    CONTACT: {
        FIELD_NAME_MIN_CARACTERES: (min = CONTACT_RULES.NAME.MIN_LENGTH) => `O nome deve ter no mínimo ${min} caracteres.`,
        FIELD_NAME_MAX_CARACTERES: (max = CONTACT_RULES.NAME.MAX_LENGTH) => `O nome deve ter no máximo ${max} caracteres.`,
        FIELD_EMAIL_INVALID: "O e-mail fornecido é inválido.",
        FIELD_MESSAGE_MIN_CARACTERES: (min = CONTACT_RULES.MESSAGE.MIN_LENGTH) => `A mensagem deve ter no mínimo ${min} caracteres.`,
        FIELD_MESSAGE_MAX_CARACTERES: (max = CONTACT_RULES.MESSAGE.MAX_LENGTH) => `A mensagem deve ter no máximo ${max} caracteres.`
    },

    CUSTOMER: {
        NOT_FOUND: "Cliente não encontrado.", 
        FIELD_NAME_MIN_CARACTERES: (min = CUSTOMER_RULES.NAME.MIN_LENGTH) => `O nome deve ter no mínimo ${min} caracteres.`,
        FIELD_NAME_MAX_CARACTERES: (max = CUSTOMER_RULES.NAME.MAX_LENGTH) => `O nome deve ter no máximo ${max} caracteres.`,
        FIELD_EMAIL_INVALID: "O e-mail fornecido é inválido.",
        FIELD_EMAIL_ALREADY_EXISTS: "O e-mail fornecido já está em uso.",
        FIELD_PASSWORD_MIN_CARACTERES: (min = CUSTOMER_RULES.PASSWORD.MIN_LENGTH) => `A senha deve ter no mínimo ${min} caracteres.`,
        FIELD_PASSWORD_MAX_CARACTERES: (max = CUSTOMER_RULES.PASSWORD.MAX_LENGTH) => `A senha deve ter no máximo ${max} caracteres.`
    }
});

