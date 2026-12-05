import type { Request, Response, NextFunction } from "express";
import type { INewsDeleteService } from "../../services/news/news-delete-service.ts";
import { idParamValidation } from "../../validation/news-schema-validation.ts";

export class NewsDeleteController {

    private readonly newsDeleteService: INewsDeleteService;

    constructor(newsDeleteService: INewsDeleteService) {
        this.newsDeleteService = newsDeleteService;
    }

    public async deleteById(request: Request, response: Response, next: NextFunction): Promise<void> {

        try {
            const { id } = idParamValidation.parse(request.params);

            await this.newsDeleteService.deleteById(id);

            response.status(204).send();

        } catch (error) {
            next(error);
        }
    }
}