import { AppError } from "../errors/app-error.ts";
import { MESSAGES_ERROR } from "../errors/messages-error.ts";

const AUTH_CONFIG = Object.freeze({
    JWT: {
        SECRET: process.env.JWT_SECRET,
        EXPIRES_IN: process.env.JWT_EXPIRES_IN
    }    
});

export function retrievesSecretAndExpiresIn() {
    const { SECRET, EXPIRES_IN } = AUTH_CONFIG.JWT;

    if (!SECRET) {
        throw new AppError(MESSAGES_ERROR.AUTHENTICATION.JWT_SECRET_NOT_CONFIGURED, 500);
    }

    if (!EXPIRES_IN) {
        throw new AppError(MESSAGES_ERROR.AUTHENTICATION.JWT_EXPIRES_IN_NOT_CONFIGURED, 500);
    }

    return { SECRET, EXPIRES_IN };
}