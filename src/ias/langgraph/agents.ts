import { createAgent } from 'langchain';
import { ChatGoogle } from "@langchain/google/node";
import { getEnvironmentVariable } from "./configs.ts";
import { AppError } from '../../errors/app-error.ts';
import { MESSAGES_ERROR } from '../../errors/messages-error.ts';
import { z } from "zod";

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

// Cache por assinatura de configuração para impedir que um nó reutilize o agente de outro
type AgentInstance = ReturnType<typeof createAgent>;
const agentCache = new Map<string, AgentInstance>();

export function getAgent(cacheKey: string, model: string, systemPrompt: string, responseFormat: z.ZodType): AgentInstance {

    // Valida entradas obrigatórias antes de instanciar ou consultar o cache
    if (!cacheKey.trim() || !model.trim() || !systemPrompt.trim() || !responseFormat) {
        throw new AppError(MESSAGES_ERROR.IA.AGENT.BUILD_ERROR, 500);
    }

    let agent = agentCache.get(cacheKey);
    if (!agent) {
        agent = buildAgent(model, systemPrompt, responseFormat);
        agentCache.set(cacheKey, agent);
    }

    return agent;
}

function buildAgent(model: string, systemPrompt: string, responseFormat: z.ZodType): AgentInstance {
    return createAgent({
        model,
        systemPrompt,
        responseFormat
    });
}

