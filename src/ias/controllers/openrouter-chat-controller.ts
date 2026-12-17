import type { Request, Response, NextFunction } from 'express';
import { OpenRouterChatService } from '../services/openrouter-chat-service.ts';

export class OpenRouterChatController {

    private openRouterRespService: OpenRouterChatService;

    constructor(openRouterRespService: OpenRouterChatService) {
        this.openRouterRespService = openRouterRespService;
    }

    public async process(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const { task } = request.body;
            const result = await this.openRouterRespService.generate(task);

            response.status(200).json(result);

        } catch (error) {
            next(error);
        }
    }
}