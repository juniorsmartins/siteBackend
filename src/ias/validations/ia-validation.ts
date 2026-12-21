import { z } from "zod";

export const openrouterChatSchemaValidation = z.object({
    task: z.string()
})

export const langchainAgentSchemaValidation = z.object({
    task: z.string()
});

export const langgraphAgentSchemaValidation = z.object({
    question: z.string().min(5),
    thread_id: z.uuid().optional()
});
