import { StateSchema, MessagesValue, StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { JournalisticBriefingSchema, SearchWebSchema, SearchDbSchema } from "../validations/writer-validation.ts";

export const writerStateSchema = new StateSchema({
    userId: z.string().optional(),
    threadId: z.string(), 
    briefing: JournalisticBriefingSchema, 
    searchWeb: SearchWebSchema,
    searchDb: SearchDbSchema,
    messages: MessagesValue
});