import { type IAgentWriterService } from "../services/agent-writer-service.ts";
import type { Request, Response, NextFunction } from "express";

export class AgentWriterController {

    private agentWriterService: IAgentWriterService;

    constructor(agentWriterService: IAgentWriterService) {
        this.agentWriterService = agentWriterService;
    }

    public async writer(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const briefing = request.body;
            const result = await this.agentWriterService.writer(briefing);

            response.status(200).json({ result });

        } catch (error) {
            next(error);
        }
    }
}