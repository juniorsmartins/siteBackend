import { JournalisticBriefingSchema, SourceSchema, ArticleSchema } from "../validations/writer-validation.ts";
import { StateSchema } from "@langchain/langgraph";
import { z } from "zod";

export const writerState = new StateSchema({
    userId: z.string().optional(),
    threadId: z.string(), 
    briefing: JournalisticBriefingSchema, 
    candidates: z.array(SourceSchema).default([]),  // achados ainda não avaliados
    sources: z.array(SourceSchema).default([]),     // fontes aprovadas
    seenUrls: z.array(z.string()).default([]),      // evita repetir links
    queries: z.array(z.string()).default([]),       // evita repetir buscas
    feedback: z.string().default(""),               // o que ainda falta pesquisar
    iterations: z.number().default(0),
    article: ArticleSchema.optional()

    // searchWeb: SearchWebResponseFormat,
    // messages: MessagesValue
});