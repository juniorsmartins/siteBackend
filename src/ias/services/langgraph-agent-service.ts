import { kortexGraph } from "../langgraph/kortex-graph.ts";
import { HumanMessage } from "@langchain/core/messages";

export interface ITaskResult {
    conversationId: string;
    graphResult: unknown;
}

export interface ILangGraphAgentService {
    answerQuestion(question: string, conversation_id?: string): Promise<ITaskResult>;
}

export class LangGraphAgentService implements ILangGraphAgentService {

    public async answerQuestion(question: string, conversation_id?: string): Promise<ITaskResult> {

        const conversationId = conversation_id ?? crypto.randomUUID();
        
        const result = await kortexGraph.invoke(
            {
                messages: [new HumanMessage(question)],
                question,
                conversationId
            },
            { configurable: { thread_id: conversationId }} // thread_id é a chave esperada pelo checkpointer
        );

        return {
            conversationId: conversationId,
            graphResult: result
        };
    }
}