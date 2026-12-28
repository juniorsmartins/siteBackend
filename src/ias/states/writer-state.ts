import { StateSchema, MessagesValue } from "@langchain/langgraph";
import { JournalisticBriefingSchema, SearchWebResponseFormat } from "../validations/writer-validation.ts";
import { z } from "zod";

export const writerState = new StateSchema({
    userId: z.string().optional(),
    threadId: z.string(), 
    briefing: JournalisticBriefingSchema, 
    searchWeb: SearchWebResponseFormat,
    messages: MessagesValue
});