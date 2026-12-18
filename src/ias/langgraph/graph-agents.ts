import { z } from "zod";
import { END, MessagesZodMeta, START, StateGraph, StateSchema } from "@langchain/langgraph";
import { withLangGraph } from "@langchain/langgraph/zod";
import type { BaseMessage } from "@langchain/core/messages";

const GraphState = z.object({
    messages: withLangGraph(z.custom<BaseMessage[]>(), MessagesZodMeta),
    output: z.string(),
    command: z.enum([ 'uppercase', 'lowercase', 'unknown'])
});

export type GraphState = z.infer<typeof GraphState>;

export function buildGraph() {
    const workflow = new StateGraph({
        stateSchema: GraphState
    })

    .addNode("identifyIntent", (state: GraphState) => {
        return {
            ...state
        }
    })

    .addEdge(START, "identifyIntent")
    .addEdge("identifyIntent", END)

    return workflow.compile();
}