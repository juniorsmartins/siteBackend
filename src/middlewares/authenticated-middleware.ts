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

        const { sub: customer_id, roles } = verifyToken(token, SECRET);
        request.user = {
            id: customer_id,
            roles
        }

        return next();

    } catch (error) {
        next(error)
    }
}

function retrievesAuthHeader(request: Request): string {
    const authHeader = request.headers.authorization;
    if (!authHeader) {
        throw new AppError(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_MISSING, 401);
    }
        
    return authHeader;
}

function retrievesTokenWithoutBearer(authHeader: string): string {
    // Extrai o token do cabeçalho Authorization. Ignora o tipo (Bearer) e pega apenas o token.
    const [, token] = authHeader.split(" ");
    if (!token) {
        throw new AppError(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_MISSING, 401);
    }
    
    return token;
}

function verifyToken(token: string, secret: string): TokenPayload {
    try {
        const { sub: customer_id, roles } = jwt.verify(token, secret) as TokenPayload;
        return {
            sub: customer_id,
            roles
        };

    } catch (error) {
        throw new AppError(MESSAGES_ERROR.AUTHENTICATION.JWT_TOKEN_INVALID, 401);
    }
}