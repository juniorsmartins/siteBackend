import { kortexGraph } from "../langgraph/graphs.ts";
import { HumanMessage } from "@langchain/core/messages";
import { type AnswerOutputData } from "../langgraph/answer-schema.ts";
import { answerRepository } from "../langgraph/answer-repository.ts";
import { type AgentRoute } from "../langgraph/constants.ts";

export interface ITaskResult {
    threadId: string;
    route: AgentRoute;
    question: string;
    answer: string;
}

export interface ILangGraphAgentService {
    answerQuestion(question: string, thread_id?: string): Promise<ITaskResult>;
    findHistoryByThreadId(thread_id: string): Promise<AnswerOutputData[]>;
}

export class LangGraphAgentService implements ILangGraphAgentService {

    public async answerQuestion(question: string, thread_id?: string): Promise<ITaskResult> {

        const threadId = thread_id?.trim() || crypto.randomUUID();
        
        // Executa o grafo com a pergunta atual e o threadId
        const result = await kortexGraph.invoke(
            { 
                threadId, 
                question, 
                messages: [new HumanMessage(question)] 
            },
            {
                runName: "kortex-news",
                tags: ["kortex-news", "production"],
                metadata: { thread_id: threadId },
                configurable: { thread_id: threadId }
            }
        );

        return {
            threadId,
            route: result.route!,
            question: result.question,
            answer: result.answer
        };
    }

    public async findHistoryByThreadId(thread_id: string): Promise<AnswerOutputData[]> {

        const cleanThreadId = thread_id.trim();
        if (!cleanThreadId) {
            return [];
        }

        return answerRepository.findByThreadId(cleanThreadId);
    }
}