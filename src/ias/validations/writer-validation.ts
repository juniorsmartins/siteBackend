import { TYPE_PRODUCT_ENUM, TYPE_LEAD_ENUM, TYPE_TEXT_ENUM, PUBLISHING_PLATFORM_ENUM } from '../constants/writer-constants.ts';
import { EDITORIAS } from '../../constants/news-constants.ts';
import { z } from 'zod';

// ============================================
// SCHEMAs parciais
// ============================================

const MetadataSchema = z.object({
    tone: z.string()
        .min(3, 'Tone must be at least 3 characters long')
        .max(100, 'Tone must be at most 100 characters long')
        .default('neutral'),
    
    targetAudience: z.string()
        .min(3, 'Target audience must be at least 3 characters long')
        .max(150, 'Target audience must be at most 150 characters long')
        .default('general'),

    seoKeywords: z.array(
            z.string()
                .min(2, 'SEO keyword must be at least 2 characters long')
                .max(100, 'SEO keyword must be at most 100 characters long')
        )
        .optional(),
    
    publishingPlatform: z.enum(Object.values(PUBLISHING_PLATFORM_ENUM))
        .default(PUBLISHING_PLATFORM_ENUM.WEB),
    
    wordCount: z.object(
        {
            min: z.number().int().positive().default(400),
            max: z.number().int().positive().default(600),
        }
    ).refine((data) => data.min < data.max, {
            message: 'O mínimo de palavras deve ser menor que o máximo',
            path: ['wordCount', 'min']
        }
    ).refine((data) => data.max - data.min >= 50, {
            message: 'A margem entre min e max deve ser de pelo menos 50 palavras',
            path: ['wordCount', 'max']
        }
    )
}).strict();

const TechniquesSchema = z.object({
    typeProduct: z.enum(Object.values(TYPE_PRODUCT_ENUM))
        .default(TYPE_PRODUCT_ENUM.NEWS),

    typeLead: z.enum(Object.values(TYPE_LEAD_ENUM))
        .default(TYPE_LEAD_ENUM.CLASSIC),

    typeText: z.enum(Object.values(TYPE_TEXT_ENUM))
        .default(TYPE_TEXT_ENUM.INVERTED_PYRAMID),
}).strict();

const FactsSchema = z.object({
    who: z.string()
        .min(2, 'Informe quem são os protagonistas do acontecimento.')
        .max(300, 'Campo "who" muito longo.'),

    what: z.string()
        .min(10, 'O "what" precisa descrever o fato central com mais detalhes')
        .max(500, 'Campo "what" muito longo. Mova detalhes para o "how".'),

    when: z.string()
        .min(5, 'Informe quando o fato ocorreu')
        .max(200, 'Seja mais conciso no "when". Use formato jornalístico (ex: "na tarde deste domingo (20)")'),

    where: z.string()
        .min(3, 'Informe onde o fato ocorreu')
        .max(200),

    why: z.string()
        .min(10, 'Explique por que o fato é relevante ou o contexto em que ocorreu')
        .max(500),

    how: z.string()
        .min(20, 'O "how" precisa detalhar como o fato se desenrolou')
        .max(1500, 'Campo "how" muito longo. Considere estruturar em subcampos.')
}).strict();

const CitationSchema = z.object({
    sourceName: z
        .string()
        .min(2, 'Informe o nome da fonte')
        .max(100),

    sourceQualification: z
        .string()
        .min(3, 'Qualifique a fonte (ex: "técnico do Cuiabá Arsenal" ou "deputado federal por São Paulo")')
        .max(150),

    quote: z
        .string()
        .min(10, 'A citação está muito curta')
        .max(1000, 'Citação muito longa. Considere recortá-la.'),

    context: z
        .string()
        .min(5, 'Descreva o contexto em que a fala foi dada')
        .max(300)
        .optional(),

    relevance: z
        .string()
        .min(10, 'Explique por que essa citação é relevante para a matéria')
        .max(300)
}).strict();

const AdditionalContextSchema = z.object({
    describe: z
        .string()
        .min(10, 'O contexto adicional precisa ser mais detalhado')
        .max(600)
}).strict();

// ============================================
// SCHEMA RAIZ
// ============================================

export const JournalisticBriefingSchema = z.object({
    section: z.enum(Object.values(EDITORIAS)),

    metadata: MetadataSchema,
    techniques: TechniquesSchema,
    facts: FactsSchema,

    citations: z.array(CitationSchema)
        .min(1, 'Informe pelo menos uma citação')
        .max(10, 'Muitas citações para uma única matéria'),

    additionalContext: z.array(AdditionalContextSchema)
        .max(5, 'Muitos contextos adicionais. Foque nos mais relevantes.')
        .optional()
        .default([])
}).strict() // Garante que nenhum campo extra seja permitido no objeto principal;

export const WriterInputSchema = z.object({
    userId: z.string().optional(),
    threadId: z.string().optional(), 
    briefing: JournalisticBriefingSchema
}).strict();

export const SourceSchema = z.object({
    title: z.string(),
    url: z.string(),
    content: z.string(),
    publishedDate: z.string().optional(),
});

export const ArticleSchema = z.object({
    title: z.string().describe("Título"),
    subtitle: z.string().describe("Linha fina"),
    body: z.string().describe("Texto completo, em parágrafos"),
    editorNotes: z.array(z.string()).describe("Divergências ou pontos que o editor deve checar. Lista vazia se não houver."),
});

export const WriterOutputSchema = z.object({
    userId: z.string().optional(),
    threadId: z.string().optional(), 
    answer: z.string(),
    editorNotes: z.array(z.string()),
    sources: z.array(z.object({ title: z.string(), url: z.string() }))
}).strict();

// export const SearchWebResponseFormat = z.object({
//     results: z.array(z.object({
//         title: z.string().describe("Título exato do resultado da busca"),
//         content: z.string().min(1).describe("Conteúdo ou resumo detalhado retornado pela busca (obrigatório, copie do retorno da ferramenta)"),
//         url: z.string().describe("URL exata do resultado"),
//         publishedDate: z.string().optional().describe("Data de publicação, se houver"),
//         score: z.number().optional().describe("Score de relevância retornado pela busca"),
//     }))
// });

// O que o avaliador é obrigado a responder.
export const evaluationSchema = z.object({
    approvedUrls: z.array(z.string()),  // links que passaram
    feedback: z.string(),               // o que ainda falta
});

// ============================================
// TIPOS INFERIDOS (TypeScript)
// ============================================

export type JournalisticBriefingType = z.infer<typeof JournalisticBriefingSchema>;
export type WriterInputType = z.infer<typeof WriterInputSchema>;
export type WriterOutputType = z.infer<typeof WriterOutputSchema>;
export type SourceType = z.infer<typeof SourceSchema>;
export type ArticleType = z.infer<typeof ArticleSchema>;
// export type SearchWebType = z.infer<typeof SearchWebResponseFormat>;
