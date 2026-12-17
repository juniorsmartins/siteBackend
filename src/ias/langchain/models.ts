import { ChatOpenRouter } from "@langchain/openrouter";
import { ChatGoogle } from "@langchain/google";
import { initChatModel } from "langchain";

// conexão pelo OpenRouter
export const modelChatOpenRouter = new ChatOpenRouter("nvidia/nemotron-3.5-lightning:free", {
  temperature: 0.1,
  verbose: false,
  maxTokens: 2048,
  maxRetries: 0, // Evita que o LangChain insista quando o limite diário já estourou
  topP: 0.3 // Define a probabilidade cumulativa para amostragem de tokens. Com 0.3 só entra o topo absoluto das probabilidades. O texto fica mais previsível, direto e conservador.
});

// conexão direta com Google
export const modelChatGoogle = await initChatModel("gemini-3.5-flash-lite", {
  modelProvider: "google",
  temperature: 0.5,
  timeout: 600_000,
  maxTokens: 2048,
  topP: 0.3
});

// conexão direta com Google
export const modelChatGoogleGenAi = new ChatGoogle({
    "model": "gemini-3.8-flash",
    "temperature": 0.1,
    "verbose": false,
    "maxRetries": 0,
    "topP": 0.3
});
