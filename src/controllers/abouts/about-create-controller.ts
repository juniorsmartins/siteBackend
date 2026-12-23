import type { Request, Response, NextFunction } from "express";
import type { IAboutCreateService } from "../../services/abouts/about-create-service.ts";

export class AboutCreateController {

    private aboutCreateService: IAboutCreateService;

    constructor(aboutCreateService: IAboutCreateService) {
        this.aboutCreateService = aboutCreateService;
    }

    public async create(request: Request, response: Response, next: NextFunction): Promise<void> {

        try {

            const about = request.body;

            const result = await this.aboutCreateService.create(about);

            response.status(201).json(result);

        } catch (error) {
            next(error);
        }
    }
}
