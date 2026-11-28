import type { Request, Response, NextFunction } from "express";
import { AppError } from "./app-error.ts";
import { ZodError, z } from "zod";
import { MESSAGES_ERROR } from "./messages-error.ts";

export function errorHandler(error: any, request: Request, response: Response, next: NextFunction): any {

    // Erros do Zod (validação)
    if (error instanceof ZodError) {
        return response.status(400).json({ 
            message: MESSAGES_ERROR.GENERAL.DATA_VALIDATION_ERRORS,
            issues: z.treeifyError(error)
        });
    }

    // Erros personalizados
    if (error instanceof AppError) {
        return response.status(error.statusCode).json(error.message);
    }

    // Erros não tratados
    console.log(error?.message);
    console.error(error);
    return response.status(500).json({ HandlerError: MESSAGES_ERROR.GENERAL.INTERNAL_ERROR });
}