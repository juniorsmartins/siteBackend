import type { Request, Response, NextFunction } from "express";
import type { ILangchainDeepAgentService } from "../services/langchain-agent-service.ts";

export class LangchainDeepAgentController {

    private langchainDeepAgentService: ILangchainDeepAgentService;

    constructor(langchainDeepAgentService: ILangchainDeepAgentService) {
        this.langchainDeepAgentService = langchainDeepAgentService;
    }

    public async agentAction(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {

            const { task } = request.body;
            const result = await this.langchainDeepAgentService.agentAction(task);
            response.status(200).json({ message: "Action completed successfully", result: result });

        } catch (error) {
            next(error);
        }
    }
}