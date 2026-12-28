import { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { type ClientTool, type ServerTool } from "@langchain/core/tools";
import { createAgent } from 'langchain';
import { z } from "zod";

type AgentInstance = ReturnType<typeof createAgent>;
const agentCache = new Map<string, AgentInstance>();

export function getAgent(
    cacheKey: string, 
    modelLlm: BaseChatModel, 
    systemPrompt: string, 
    responseFormat: z.ZodType, 
    // ClientTool: ferramenta que o seu código executa, como as criadas com tool().
    // ServerTool: ferramenta que o provedor executa, como o googleSearch. Ela só funciona com o provedor correspondente e depende do seu plano.
    tools: (ClientTool | ServerTool)[] = []  
): AgentInstance {

    let agent = agentCache.get(cacheKey);
    if (!agent) {
        agent = createAgent({
            model: modelLlm,
            systemPrompt,
            responseFormat,
            tools
        });

        agentCache.set(cacheKey, agent);
    }

    return agent;
}