import type { Request, Response, NextFunction } from "express";
import type { ILangGraphAgentService } from "../services/langgraph-agent-service.ts";

export class LangGraphAgentController {

    private langGraphAgentService: ILangGraphAgentService;

    constructor(langGraphAgentService: ILangGraphAgentService) {
        this.langGraphAgentService = langGraphAgentService;
    }

    public async agentAction(request: Request, response: Response, next: Function): Promise<void> {
        try {

            const { task } = request.body;
            const result = await this.langGraphAgentService.performTask(task);
            response.status(200).json({ task, result });

        } catch (error) {
            next(error);
        }
    }
}