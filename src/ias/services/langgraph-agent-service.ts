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
    result: unknown;
}

export interface ILangGraphAgentService {
    answerQuestion(question: string, thread_id?: string): Promise<ITaskResult>;
    findHistoryByThreadId(thread_id: string): Promise<AnswerOutputData[]>;
}

export class LangGraphAgentService implements ILangGraphAgentService {

    public async answerQuestion(question: string, thread_id?: string): Promise<ITaskResult> {

        const threadId = thread_id ?? crypto.randomUUID();
        
        // Executa o grafo com a pergunta atual e o threadId
        const result = await kortexGraph.invoke(
            {
                threadId,
                question,
                messages: [new HumanMessage(question)]
            },
            {
                runName: "kornets-news",
                tags: ["kornets-news", "production"],
                // 1. Mantém o metadado para filtros na aba Runs
                metadata: {
                    thread_id: threadId
                },
                // 2. Faz o LangSmith agrupar os turnos automaticamente na aba "Threads" da UI
                configurable: {
                    thread_id: threadId,
                }
            }
        );

        return {
            threadId: result.threadId,
            route: result.route!,
            question: result.question,
            answer: result.answer,
            result: result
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