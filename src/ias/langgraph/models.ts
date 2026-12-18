import { initChatModel } from 'langchain';
import { ChatGoogle } from "@langchain/google/node";
import { googleApiKey, getGoogleApiKey } from "./configs.ts";

export const modelGoogle = await initChatModel("google:gemini-4-hydrogen", {
    provider: 'google',
    apiKey: googleApiKey
});

export const model2 = new ChatGoogle({
  model: "gemini-2.5-flash", // ou o modelo disponível na sua conta do AI Studio
  apiKey: getGoogleApiKey(),
  platformType: "gai", // força o uso do Google AI Studio em vez da Vertex AI
});

// const model2 = new ChatGoogle({
//     model: "gemini-4-hydrogen",
//     apiKey: googleApiKey
// });
