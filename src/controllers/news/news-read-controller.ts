import type { Request, Response, NextFunction } from "express";
import type { INewsReadService } from "../../services/news/news-read-service.ts";
import { idParamValidation } from '../../validation/news-schema-validation.ts';

export class NewsReadController {

    private readonly newsReadService: INewsReadService;

    constructor(newsReadService: INewsReadService) {
        this.newsReadService = newsReadService;
    }

    public async findById(request: Request, response: Response, next: NextFunction): Promise<void> {

        try {
            const { id } = idParamValidation.parse(request.params);

            const newsFind = await this.newsReadService.findById(id);

            response.status(200).json(newsFind);

        } catch (error) {
            next(error);
        }
    }
}