import type { Request, Response, NextFunction } from "express";
import type { INewsCreateService } from "../../services/news/news-create-service.ts";

export class NewsCreateController {

    private newsCreateService: INewsCreateService;

    constructor(newsCreateService: INewsCreateService) {
        this.newsCreateService = newsCreateService;
    }

    public async create(reqquest: Request, response: Response, next: NextFunction): Promise<void> {

        try {
            const newsInput = reqquest.body;
            const newsCreated = await this.newsCreateService.create(newsInput);

            response.status(201).json(newsCreated);

        } catch (error) {
            next(error);
        }
    }
}