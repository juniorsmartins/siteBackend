import { type IWriterService } from "../services/writer-service.ts";
import type { Request, Response, NextFunction } from "express";
import { type JournalisticBriefing } from "../validations/writer-validation.ts";

export class WriterController {

    private writerService: IWriterService;

    constructor(writerService: IWriterService) {
        this.writerService = writerService;
    }

    public async writer(request: Request, response: Response, next: NextFunction): Promise<void> {
        try {
            const briefing: JournalisticBriefing = request.body;
            const result = await this.writerService.writer(briefing);

            response.status(200).json({ result });

        } catch (error) {
            next(error);
        }
    }
}