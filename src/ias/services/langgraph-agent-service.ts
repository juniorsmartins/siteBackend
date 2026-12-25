import { kortexGraph } from "../langgraph/graphs.ts";
import { HumanMessage } from "@langchain/core/messages";
import { type AgentRoute } from "../langgraph/constants.ts";

export interface ITaskResult {
    customerId?: string;
    threadId: string;
    question: string;
    answer: string;
    route: AgentRoute;
}

export interface ILangGraphAgentService {
    answerQuestion(question: string, customer_id?: string, thread_id?: string ): Promise<ITaskResult>;
}

export class LangGraphAgentService implements ILangGraphAgentService {

    public async answerQuestion(question: string, customer_id?: string, thread_id?: string ): Promise<ITaskResult> {

        const threadId = thread_id?.trim() || crypto.randomUUID();
        const customerId = customer_id?.trim() || "anonymous";
        
        // Executa o grafo com a pergunta atual e o threadId
        const result = await kortexGraph.invoke(
            { 
                userId: customerId,
                threadId, 
                question, 
                messages: [new HumanMessage(question)] 
            },
            {
                runName: "kortex-news",
                tags: ["kortex-news", "production"],
                metadata: { 
                    user_id: customerId,
                    thread_id: threadId 
                },
                configurable: { thread_id: threadId, userId: customerId }
            }
        );

        return {
            customerId,
            threadId,
            route: result.route!,
            question: result.question,
            answer: result.answer
        };
    }
}