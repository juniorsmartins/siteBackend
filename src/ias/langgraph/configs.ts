import { AppError } from "../../errors/app-error.ts";
import { MESSAGES_ERROR } from "../../errors/messages-error.ts";

// 3. Função para obter a chave da API do Google AI Studio a partir das variáveis de ambiente
export const getGoogleApiKey = (): string => {
    const apiKey = process.env.GOOGLE_API_KEY!;
    if (!apiKey) {
        throw new AppError(MESSAGES_ERROR.IA.MANDATORY_ENVIRONMENT_VARIABLE('GOOGLE_API_KEY'), 500);
    }
    return apiKey;
};

// export const googleApiKey = {
//   apiKey: getGoogleApiKey(),
// };