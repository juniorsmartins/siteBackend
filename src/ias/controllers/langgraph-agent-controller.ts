import type { Request, Response, NextFunction } from "express";
import type { ILangGraphAgentService } from "../services/langgraph-agent-service.ts";

export class LangGraphAgentController {

    private langGraphAgentService: ILangGraphAgentService;

    constructor(langGraphAgentService: ILangGraphAgentService) {
        this.langGraphAgentService = langGraphAgentService;
    }

    public async agentAction(request: Request, response: Response, next: Function): Promise<void> {
        try {

            const { question, conversation_id } = request.body;
            const { conversationId, graphResult } = await this.langGraphAgentService.answerQuestion(question, conversation_id);

            response.status(200).json({ 
                question, 
                conversation_id: conversationId, 
                result: graphResult 
            });

        } catch (error) {
            next(error);
        }
    }
}