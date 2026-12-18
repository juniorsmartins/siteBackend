import { z } from "zod";
import { StateSchema, MessagesValue, type GraphNode, StateGraph, START, END, MessagesZodMeta } from "@langchain/langgraph";
import { withLangGraph } from "@langchain/langgraph/zod";
import type { BaseMessage } from "@langchain/core/messages";
import { SystemMessage } from "@langchain/core/messages";
import { model2 } from "./models.ts";

const stateSchema = new StateSchema({
    messages: MessagesValue
});

const llmCall: GraphNode<typeof stateSchema> = async (state) => {
  const response = await model2.invoke([
    new SystemMessage(
      "Você é um jornalista sênior."
    ),
    ...state.messages,
  ]);
  return {
    messages: [response],
    llmCalls: 1,
  };
};

export const stateGraph = new StateGraph(stateSchema)
  .addNode("mock_llm", llmCall)
  .addEdge(START, "mock_llm")
  .addEdge("mock_llm", END)
  .compile();



// const GraphState = z.object({
//     messages: withLangGraph(z.custom<BaseMessage[]>(), MessagesZodMeta),
//     output: z.string(),
//     command: z.enum([ 'uppercase', 'lowercase', 'unknown'])
// });

// export type GraphState = z.infer<typeof GraphState>;

// export function buildGraph() {
//     const workflow = new StateGraph({
//         stateSchema: GraphState
//     })

//     .addNode("identifyIntent", (state: GraphState) => {
//         return {
//             ...state
//         }
//     })

//     .addEdge(START, "identifyIntent")
//     .addEdge("identifyIntent", END)

//     return workflow.compile();
// }