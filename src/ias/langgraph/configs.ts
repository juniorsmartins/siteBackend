import { AppError } from "../../errors/app-error.ts";
import { MESSAGES_ERROR } from "../../errors/messages-error.ts";

export const getEnvironmentVariable = (key: string): string => {
    const value = process.env[key]!;
    if (!value) {
        throw new AppError(MESSAGES_ERROR.IA.MANDATORY_ENVIRONMENT_VARIABLE(key), 500);
    }
    return value;
};