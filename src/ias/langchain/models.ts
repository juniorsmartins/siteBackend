import { ChatOpenRouter } from "@langchain/openrouter";

export const modelChatOpenRouter = new ChatOpenRouter("nvidia/nemotron-3.5-lightning:free", {
  temperature: 0.1,
  verbose: false,
  maxRetries: 0 // Evita que o LangChain insista quando o limite diário já estourou
});
