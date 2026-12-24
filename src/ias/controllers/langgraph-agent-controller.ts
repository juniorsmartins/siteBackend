import type { Request, Response, NextFunction } from "express";
import type { ILangGraphAgentService } from "../services/langgraph-agent-service.ts";
import { threadIdSchemaValidation } from "../validations/ia-validation.ts";
import { awaitAllCallbacks } from "@langchain/core/callbacks/promises";

export class LangGraphAgentController {

    private langGraphAgentService: ILangGraphAgentService;

    constructor(langGraphAgentService: ILangGraphAgentService) {
        this.langGraphAgentService = langGraphAgentService;
    }

    public async agentAction(request: Request, response: Response, next: Function): Promise<void> {
        try {

            const { question, thread_id } = request.body;
            const { 
                threadId, route, question: questionAnswer, answer, result 
            } = await this.langGraphAgentService.answerQuestion(question, thread_id);

            response.status(200).json({ 
                threadId,
                route,
                question: questionAnswer,
                answer,
                result
            });

        } catch (error) {
            next(error);

        } finally {
            // 3. Essencial em ambiente serverless (Vercel): aguarda o envio assíncrono dos logs ao LangSmith
            // antes de a função HTTP encerrar o ciclo de vida.
            await awaitAllCallbacks();
        }
    }

    public async findHistoryByThreadId(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const { thread_id } = threadIdSchemaValidation.parse(request.params);
            
            const history = await this.langGraphAgentService.findHistoryByThreadId(thread_id);

            response.status(200).json({
                thread_id,
                total: history.length,
                history,
            });

        } catch (error) {
            next(error);
        }
    }
}