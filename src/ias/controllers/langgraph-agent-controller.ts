import type { Request, Response, NextFunction } from "express";
import type { ILangGraphAgentService } from "../services/langgraph-agent-service.ts";
import { awaitAllCallbacks } from "@langchain/core/callbacks/promises";

export class LangGraphAgentController {

    private langGraphAgentService: ILangGraphAgentService;

    constructor(langGraphAgentService: ILangGraphAgentService) {
        this.langGraphAgentService = langGraphAgentService;
    }

    public async agentAction(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {

            const { customer_id, thread_id, question } = request.body;

            const { customerId, threadId, question: questionAnswer, answer, route } = 
                await this.langGraphAgentService.answerQuestion(question, customer_id, thread_id );

            response.status(200).json({ 
                customerId,
                threadId,
                question: questionAnswer,
                answer,
                route
            });

        } catch (error) {
            next(error);

        } finally {
            // 3. Essencial em ambiente serverless (Vercel): aguarda o envio assíncrono dos logs ao LangSmith
            // antes de a função HTTP encerrar o ciclo de vida.
            await awaitAllCallbacks();
        }
    }
}