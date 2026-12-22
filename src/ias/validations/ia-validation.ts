import { z } from "zod";

export const openrouterChatSchemaValidation = z.object({
    task: z.string()
})

export const langchainAgentSchemaValidation = z.object({
    task: z.string()
});

export const langgraphAgentSchemaValidation = z.object({
    question: z.string().trim().min(5),
    thread_id: z.string().optional(),
    customer_id: z.string().optional()
});

export const threadIdSchemaValidation = z.object({
    thread_id: z.uuid()
});
