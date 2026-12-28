import { StateSchema, MessagesValue } from "@langchain/langgraph";
import { JournalisticBriefingSchema, SearchWebSchema, SearchDbSchema } from "../validations/writer-validation.ts";
import { z } from "zod";

export const writerState = new StateSchema({
    userId: z.string().optional(),
    threadId: z.string(), 
    briefing: JournalisticBriefingSchema, 
    searchWeb: SearchWebSchema,
    searchDb: SearchDbSchema,
    messages: MessagesValue
});