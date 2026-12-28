import { z } from 'zod';
import { EDITORIAS } from '../../constants/news-constants.ts';
import { TYPE_PRODUCT_ENUM, TYPE_LEAD_ENUM, TYPE_TEXT_ENUM, PUBLISHING_PLATFORM_ENUM } from '../constants/writer-constants.ts';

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
            min: z.number().int().positive(),
            max: z.number().int().positive(),
        }
    )
    .refine((data) => data.min < data.max, {
        message: 'O mínimo de palavras deve ser menor que o máximo',
        path: ['wordCount', 'min'],
    })
    .refine((data) => data.max - data.min >= 50, {
        message: 'A margem entre min e max deve ser de pelo menos 50 palavras',
        path: ['wordCount', 'max'],
    })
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
        .min(3, 'Informe quem são os protagonistas da notícia')
        .max(300, 'Campo "who" muito longo. Considere separar em protagonista/oponente.'),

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
        .min(3, 'Qualifique a fonte (ex: "técnico do Cuiabá Arsenal")')
        .max(150),

    quote: z
        .string()
        .min(10, 'A citação está muito curta')
        .max(2000, 'Citação muito longa. Considere recortá-la.'),

    context: z
        .string()
        .min(5, 'Descreva o contexto em que a fala foi dada')
        .max(200),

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

export const WriterSchemaInput = z.object({
    userId: z.string().optional(),
    threadId: z.string().optional(), 
    briefing: JournalisticBriefingSchema
}).strict();

export const WriterSchemaOutput = z.object({
    userId: z.string().optional(),
    threadId: z.string().optional(), 
    answer: z.string()
}).strict();

export const SearchWebSchema = z.object({
    results: z.array(z.object({
        publishedDate: z.string().optional(),

        title: z.string()
            .min(2, 'O título precisa ter pelo menos 2 caracteres')
            .max(200, 'O título é muito longo')
            .optional(),

        content: z.string()
            .min(5, 'A descrição precisa ter pelo menos 5 caracteres')
            .max(500, 'A descrição é muito longa')
            .optional(),

        url: z.string().optional(),

        score: z.number().optional()
    })),
    answer: z.string().optional()
}).strict();

// export const SearchWebSchema = z.array(z.object({
//     publishedDate: z.string().optional(),

//     title: z.string()
//         .min(2, 'O título precisa ter pelo menos 2 caracteres')
//         .max(200, 'O título é muito longo')
//         .optional(),

//     content: z.string()
//         .min(5, 'A descrição precisa ter pelo menos 5 caracteres')
//         .max(500, 'A descrição é muito longa')
//         .optional(),

//     url: z.string().optional(),

//     score: z.number().optional()
// }).strict());

export const SearchDbSchema = z.string().optional();

// ============================================
// TIPOS INFERIDOS (TypeScript)
// ============================================

export type JournalisticBriefingType = z.infer<typeof JournalisticBriefingSchema>;
export type WriterInputType = z.infer<typeof WriterSchemaInput>;
export type WriterOutputType = z.infer<typeof WriterSchemaOutput>;
export type SearchWebType = z.infer<typeof SearchWebSchema>;
export type SearchDbType = z.infer<typeof SearchDbSchema>;
