import type { Request, Response, NextFunction } from 'express';

export class FileUploadController {

    public async create(request: Request, response: Response, next: NextFunction) {
        try {

            response.json({ file: request.file });

        } catch (error) {
            next(error);
        }
    }
}