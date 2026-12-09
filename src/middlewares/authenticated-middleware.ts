import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { retrievesSecretAndExpiresIn } from "../configs/auth-config.ts";
import { AppError } from "../errors/app-error.ts";
import { MESSAGES_ERROR } from "../errors/messages-error.ts";

interface TokenPayload {
    sub: string;
    roles: string[];
}

export function authenticatedMiddleware(request: Request, response: Response, next: NextFunction) {

    try {
        const authHeader = retrievesAuthHeader(request);
        const token = retrievesTokenWithoutBearer(authHeader);
        const { SECRET } = retrievesSecretAndExpiresIn();

        const { sub: customer_id, roles } = jwt.verify(token, SECRET) as TokenPayload;
        request.user = {
            id: customer_id,
            roles
        }

        return next();

    } catch (error) {
        throw new AppError(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_INVALID, 401);
    }
}

function retrievesAuthHeader(request: Request): string {
    const authHeader = request.headers.authorization;
        if (!authHeader) {
            console.log("Middleware - Cabeçalho Authorization não encontrado");
            throw new AppError(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_MISSING, 401);
        }
    return authHeader;
}

function retrievesTokenWithoutBearer(authHeader: string): string {
    // Extrai o token do cabeçalho Authorization. Ignora o tipo (Bearer) e pega apenas o token.
    const [, token] = authHeader.split(" ");
    if (!token) {
        console.log("Middleware - Token não encontrado no cabeçalho Authorization");
        throw new AppError(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_MISSING, 401);
    }
    return token;
}