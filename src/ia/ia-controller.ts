import type { Request, Response, NextFunction } from 'express';

export class IAController {

    public async process(request: Request, response: Response, next: NextFunction) {
        try {

            response.status(200).json({ message: "IA process completed successfully" });

        } catch (error) {
            next(error);
        }
    }
}