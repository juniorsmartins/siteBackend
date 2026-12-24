import { createAgent } from 'langchain';
import { ChatGoogle } from "@langchain/google/node";
import { getEnvironmentVariable } from "./configs.ts";
import { agentGraphSystemPrompt, routerDecisionPrompt } from "./prompts.ts";
import { AGENT_ROUTES } from './constants.ts';
import { AppError } from '../../errors/app-error.ts';
import { MESSAGES_ERROR } from '../../errors/messages-error.ts';
import { z } from "zod";

// export const modelInitChatGoogle = await initChatModel("google:gemini-4-hydrogen", {
//     provider: 'google',
//     apiKey: googleApiKey
// });mo

// export const llmRouterDecisionModel = new ChatGoogle({
//   model: getEnvironmentVariable("GEMINI_ROUTER_DECISION_MODEL"), // Roteamento (routerNode) e extração de palavra-chave — baixíssima latência e alta cota.
//   apiKey: getEnvironmentVariable("GOOGLE_API_KEY"),
//   platformType: "gai", // força o uso do Google AI Studio em vez da Vertex AI
//   temperature: 0, // força respostas determinísticas para o roteador
// });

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

const routerDecisionSchema = z.object({
  route: z.enum(AGENT_ROUTES)
    .describe(
      "Rota 'direct' para conceitos gerais e definições; 'db' para acervo de matérias do Kortex News; 'web' para fatos atuais; 'about' para informações institucionais sobre o Kortex News."
    ),
});

// Criação do modelo de agente com ponto de verificação e resposta estruturada
export const agentRouterDecision = createAgent({
  model: getEnvironmentVariable("GENERAL_AGENT_MODEL"), 
  systemPrompt: routerDecisionPrompt,
  responseFormat: routerDecisionSchema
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

