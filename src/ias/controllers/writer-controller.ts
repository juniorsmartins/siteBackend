import { type IWriterService } from "../services/writer-service.ts";
import type { Request, Response, NextFunction } from "express";

export class WriterController {

    private writerService: IWriterService;

    constructor(writerService: IWriterService) {
        this.writerService = writerService;
    }

    public async writer(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const { briefing: journalisticBriefing, threadId, userId } = request.body;

            const result = await this.writerService.writer(journalisticBriefing, threadId, userId);

            response.status(200).json(result);

        } catch (error) {
            next(error);
        }
    }
}