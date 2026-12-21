import { initChatModel } from 'langchain';
import { ChatGoogle } from "@langchain/google/node";
import { getGoogleApiKey } from "./configs.ts";

// export const modelInitChatGoogle = await initChatModel("google:gemini-4-hydrogen", {
//     provider: 'google',
//     apiKey: googleApiKey
// });mo

export const llmRouterDecisionModel = new ChatGoogle({
  model: "gemini-3.5-flash-lite", // Roteamento (routerNode) e extração de palavra-chave — baixíssima latência e alta cota.
  apiKey: getGoogleApiKey(),
  platformType: "gai", // força o uso do Google AI Studio em vez da Vertex AI
  temperature: 0, // força respostas determinísticas para o roteador
});

export const llmSearchModel = new ChatGoogle({
  model: "gemini-2.5-flash-lite", // webSearchNode: lista Grounding with Google Search gratuito (até 500 req/dia) na documentação.
  apiKey: getGoogleApiKey(),
  platformType: "gai", 
  temperature: 0.1,
}).bindTools([{ googleSearch: {} }]);

export const llmModelChatGoogle = new ChatGoogle({
  model: "gemini-3.8-flash", // Uso geral e redação — rápido, multimodal e ótimo para raciocínio equilibrado.
  apiKey: getGoogleApiKey(),
  platformType: "gai", 
});


