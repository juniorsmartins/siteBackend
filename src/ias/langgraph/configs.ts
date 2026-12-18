import { AppError } from "../../errors/app-error.ts";
import { MESSAGES_ERROR } from "../../errors/messages-error.ts";

export const getGoogleApiKey = (): string => {
    const apiKey = process.env.GOOGLE_API_KEY!;
    if (!apiKey) {
        throw new AppError(MESSAGES_ERROR.IA.MANDATORY_ENVIRONMENT_VARIABLE('GOOGLE_API_KEY'), 500);
    }
    return apiKey;
};

export const googleApiKey = {
  apiKey: getGoogleApiKey(),
};