import { ChatOpenRouter } from "@langchain/openrouter";
import { ChatGoogle } from "@langchain/google";
import { initChatModel } from "langchain";

// usa OpenRouter
export const modelChatOpenRouter = new ChatOpenRouter("nvidia/nemotron-3.5-lightning:free", {
  temperature: 0.1,
  verbose: false,
  maxRetries: 0 // Evita que o LangChain insista quando o limite diário já estourou
});

// usa OpenRouter
export const modelChatGoogle = await initChatModel("gemini-3.1-pro-preview", {
  modelProvider: "google",
  temperature: 0.5,
  timeout: 600_000
});

// conexão direta com Google
export const modelChatGoogleGenAi = new ChatGoogle({
    "model": "gemini-4-hydrogen",
    "temperature": 0.1,
    "verbose": false,
    "maxRetries": 0
});