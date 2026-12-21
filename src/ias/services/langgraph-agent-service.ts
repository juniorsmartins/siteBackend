import { kortexGraph } from "../langgraph/kortex-graph.ts";
import { HumanMessage, AIMessage, BaseMessage } from "@langchain/core/messages";
import { type AnswerOutputData } from "../langgraph/answer-schema.ts";
import { AnswerRepository } from "../langgraph/answer-repository.ts";
import { withTimeout } from "../../utils/general-utils.ts";

export interface ITaskResult {
    threadId: string;
    result: unknown;
}

export interface ILangGraphAgentService {
    answerQuestion(question: string, thread_id?: string): Promise<ITaskResult>;
    findHistoryByThreadId(thread_id: string): Promise<AnswerOutputData[]>;
}

export class LangGraphAgentService implements ILangGraphAgentService {

    public async answerQuestion(question: string, thread_id?: string): Promise<ITaskResult> {

        const threadId = thread_id ?? crypto.randomUUID();

        // 1. Se já existe thread_id, busca histórico persistido no MongoDB (não usa RAM)
        const previousAnswers = thread_id
            ? await this.loadRecentHistory(threadId, 6, 3_500)
            : [];

        // 2. Reconstrói a janela recente de mensagens + a pergunta atual
        const historyMessages = this.answersToMessages(previousAnswers);
        const inputMessages = [...historyMessages, new HumanMessage(question)];
        
        // 3. Executa o grafo passando o histórico recuperado
        const result = await kortexGraph.invoke(
            {
                messages: inputMessages,
                question,
                threadId,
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
            result: result.answer
        };
    }

    public async findHistoryByThreadId(thread_id: string): Promise<AnswerOutputData[]> {

        const cleanThreadId = thread_id.trim();
        if (!cleanThreadId) {
            return [];
        }

        return AnswerRepository.findByThreadId(cleanThreadId);
    }

    private async loadRecentHistory(threadId: string, limit: number, timeoutMs: number): Promise<AnswerOutputData[]> {
        try {
            // 1. Aplica timeout no lado do Node + maxTimeMS no MongoDB
            return await withTimeout(
                AnswerRepository.findByThreadId(threadId, { limit, maxTimeMs: timeoutMs }),
                timeoutMs,
                `findByThreadId(${threadId})`
            );

        } catch (error) {
            // 2. Fallback seguro: não bloqueia o turno do usuário se o banco demorar
            console.warn("[LangGraphAgentService] Falha/timeout ao carregar histórico:", error);
            return [];
        }
    }

    // Converte os últimos N turnos salvos no MongoDB em mensagens para o grafo
    private answersToMessages(records: AnswerOutputData[]): BaseMessage[] {

        const messages: BaseMessage[] = [];

        for (const item of records) {
            if (item.question) {
                messages.push(new HumanMessage(item.question));
            }
            if (item.answer) {
                messages.push(new AIMessage(item.answer));
            }
        }

        return messages;
    }
}