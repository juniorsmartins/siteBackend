import { ChatOpenRouter } from "@langchain/openrouter";
import { ChatGoogle } from "@langchain/google";
import { initChatModel } from "langchain";

// conexão pelo OpenRouter
export const modelChatOpenRouter = new ChatOpenRouter("nvidia/nemotron-3.5-lightning:free", {
  temperature: 0.1,
  verbose: false,
  maxRetries: 0 // Evita que o LangChain insista quando o limite diário já estourou
});

// conexão direta com Google
export const modelChatGoogle = await initChatModel("gemini-3.5-flash-lite", {
  modelProvider: "google",
  temperature: 0.5,
  timeout: 600_000
});

// conexão direta com Google
export const modelChatGoogleGenAi = new ChatGoogle({
    "model": "gemini-3.5-flash-lite",
    "temperature": 0.1,
    "verbose": false,
    "maxRetries": 0
});