import type { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/app-error.ts";
import { MESSAGES_ERROR } from "../errors/messages-error.ts";

export function authorizedMiddleware(roles: string[]) {

    return (request: Request, response: Response, next: NextFunction) => {

        if (!request.user || !roles.includes(request.user.roles[0])) {
            throw new AppError(MESSAGES_ERROR.AUTHORIZATION.NOT_AUTHORIZED_ACCESS, 403);
        }

        return next();
    }
}