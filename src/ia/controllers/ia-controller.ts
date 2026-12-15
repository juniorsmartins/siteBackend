import type { Request, Response, NextFunction } from 'express';
import { OpenRouterRespService } from '../services/openrouter-resp-service.ts';

export class IAController {

    private openRouterRespService: OpenRouterRespService;

    constructor(openRouterRespService: OpenRouterRespService) {
        this.openRouterRespService = openRouterRespService;
    }

    public async process(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const { question } = request.body;
            const result = await this.openRouterRespService.generate(question);

            response.status(200).json(result);

        } catch (error) {
            next(error);
        }
    }
}