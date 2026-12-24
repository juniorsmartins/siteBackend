import { createAgent } from 'langchain';
import { ChatGoogle } from "@langchain/google/node";
import { getEnvironmentVariable } from "./configs.ts";
import { z } from "zod";

export const llmSearchModel = new ChatGoogle({
  model: getEnvironmentVariable("GEMINI_SEARCH_MODEL"), // webSearchNode: lista Grounding with Google Search gratuito (até 500 req/dia) na documentação.
  apiKey: getEnvironmentVariable("GOOGLE_API_KEY"),
  platformType: "gai", 
  temperature: 0.1,
}).bindTools([{ googleSearch: {} }]);

// Cache por assinatura de configuração para impedir que um nó reutilize o agente de outro
type AgentInstance = ReturnType<typeof createAgent>;
const agentCache = new Map<string, AgentInstance>();

export function getAgent(cacheKey: string, model: string, systemPrompt: string, responseFormat: z.ZodType): AgentInstance {

    let agent = agentCache.get(cacheKey);
    if (!agent) {
        agent = createAgent({ model, systemPrompt, responseFormat });
        agentCache.set(cacheKey, agent);
    }

    return agent;
}
