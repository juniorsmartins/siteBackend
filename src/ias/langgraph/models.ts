import { initChatModel } from 'langchain';
import { ChatGoogle } from "@langchain/google/node";
import { getEnvironmentVariable } from "./configs.ts";

// export const modelInitChatGoogle = await initChatModel("google:gemini-4-hydrogen", {
//     provider: 'google',
//     apiKey: googleApiKey
// });mo

export const llmRouterDecisionModel = new ChatGoogle({
  model: getEnvironmentVariable("GEMINI_ROUTER_DECISION_MODEL"), // Roteamento (routerNode) e extração de palavra-chave — baixíssima latência e alta cota.
  apiKey: getEnvironmentVariable("GOOGLE_API_KEY"),
  platformType: "gai", // força o uso do Google AI Studio em vez da Vertex AI
  temperature: 0, // força respostas determinísticas para o roteador
});

export const llmSearchModel = new ChatGoogle({
  model: getEnvironmentVariable("GEMINI_SEARCH_MODEL"), // webSearchNode: lista Grounding with Google Search gratuito (até 500 req/dia) na documentação.
  apiKey: getEnvironmentVariable("GOOGLE_API_KEY"),
  platformType: "gai", 
  temperature: 0.1,
}).bindTools([{ googleSearch: {} }]);

export const llmGeneralModel = new ChatGoogle({
  model: getEnvironmentVariable("GEMINI_GENERAL_MODEL"), // Uso geral e redação — rápido, multimodal e ótimo para raciocínio equilibrado.
  apiKey: getEnvironmentVariable("GOOGLE_API_KEY"),
  platformType: "gai", 
  temperature: 0.2
});


