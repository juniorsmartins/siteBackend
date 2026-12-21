import { kortexGraph } from "../langgraph/kortex-graph.ts";
import { HumanMessage } from "@langchain/core/messages";

export interface ITaskResult {
    threadId: string;
    result: unknown;
}

export interface ILangGraphAgentService {
    answerQuestion(question: string, thread_id?: string): Promise<ITaskResult>;
}

export class LangGraphAgentService implements ILangGraphAgentService {

    public async answerQuestion(question: string, thread_id?: string): Promise<ITaskResult> {

        const threadId = thread_id ?? crypto.randomUUID();
        
        const result = await kortexGraph.invoke(
            {
                messages: [new HumanMessage(question)],
                question,
                threadId
            },
            { configurable: { thread_id: threadId }} // thread_id é a chave esperada pelo checkpointer
        );

        return {
            threadId: result.threadId,
            result: result
        };
    }
}