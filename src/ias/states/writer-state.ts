import { StateSchema, MessagesValue, StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { z } from "zod";
import { JournalisticBriefingSchema, type JournalisticBriefing } from "../validations/writer-validation.ts";

export const writerStateSchema = new StateSchema({
    briefing: JournalisticBriefingSchema,
});