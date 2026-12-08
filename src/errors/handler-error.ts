import type { Request, Response, NextFunction } from "express";
import { AppError } from "./app-error.ts";
import { ZodError, z } from "zod";
import { MESSAGES_ERROR } from "./messages-error.ts";

export function handlerError(
    error: unknown, _request: Request, response: Response, next: NextFunction
): Response | void {

    // Se a resposta já começou, delega para o handler padrão do Express.
    if (response.headersSent) {
        return next(error);
    }

    // Erros do Zod (validação)
    if (error instanceof ZodError) {
        response.status(400).json({ 
            message: MESSAGES_ERROR.GENERAL.DATA_VALIDATION_ERRORS,
            issues: z.treeifyError(error) // error.format()
        });
        return 
    };

    // Erros personalizados
    if (error instanceof AppError) {
        response.status(error.statusCode).json(error.message);
        return 
    };

    // Erros não tratados
    console.error(error);
    response.status(500).json({ 
        HandlerError: MESSAGES_ERROR.GENERAL.INTERNAL_ERROR 
    });
    return 
}