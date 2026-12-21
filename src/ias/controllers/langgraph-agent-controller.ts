import type { Request, Response, NextFunction } from "express";
import type { ILangGraphAgentService } from "../services/langgraph-agent-service.ts";

export class LangGraphAgentController {

    private langGraphAgentService: ILangGraphAgentService;

    constructor(langGraphAgentService: ILangGraphAgentService) {
        this.langGraphAgentService = langGraphAgentService;
    }

    public async agentAction(request: Request, response: Response, next: Function): Promise<void> {
        try {

            const { question, thread_id } = request.body;
            const { threadId, result } = await this.langGraphAgentService.answerQuestion(question, thread_id);

            response.status(200).json({ 
                question, 
                thread_id: threadId, 
                result: result 
            });

        } catch (error) {
            next(error);
        }
    }
}