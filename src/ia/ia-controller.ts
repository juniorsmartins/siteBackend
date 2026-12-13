import type { Request, Response, NextFunction } from 'express';
import type { IIaService } from './ia-service.ts';

export class IAController {

    private iaService: IIaService;

    constructor(iaService: IIaService) {
        this.iaService = iaService;
    }

    public async process(request: Request, response: Response, next: NextFunction) {
        try {
            const { question } = request.body;
            const result = await this.iaService.chat(question);

            response.status(200).json({ message: "IA process completed successfully", result });

        } catch (error) {
            next(error);
        }
    }
}