import { initChatModel } from 'langchain';
import { ChatGoogle } from "@langchain/google/node";
import { getGoogleApiKey } from "./configs.ts";

// export const modelInitChatGoogle = await initChatModel("google:gemini-4-hydrogen", {
//     provider: 'google',
//     apiKey: googleApiKey
// });mo

// 4. Modelo LLM via Google AI Studio
export const llmModelChatGoogle = new ChatGoogle({
  model: "gemini-2.5-flash", // ou o modelo disponível na sua conta do AI Studio
  apiKey: getGoogleApiKey(),
  platformType: "gai", // força o uso do Google AI Studio em vez da Vertex AI
});

export const llmSearchModel = new ChatGoogle({
  model: "gemini-2.5-flash", 
  apiKey: getGoogleApiKey(),
  platformType: "gai", 
  temperature: 0.1,
}).bindTools([{ googleSearch: {} }]);



// const model2 = new ChatGoogle({
//     model: "gemini-2.5-flash",
//     apiKey: googleApiKey
// });
