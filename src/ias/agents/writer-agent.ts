import { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { type ClientTool, type ServerTool } from "@langchain/core/tools";
import { createAgent } from 'langchain';
import { z } from "zod";

type AgentInstance = ReturnType<typeof createAgent>;
const agentCache = new Map<string, AgentInstance>();

interface AgentOptions {
    responseFormat?: z.ZodType;              // formato obrigatório da resposta
    tools?: (ClientTool | ServerTool)[];     // o que o agente pode usar
    // middleware?: AgentMiddleware[];          // regras extras, como limite de buscas
}

export function getAgent(
    cacheKey: string, 
    modelLlm: BaseChatModel, 
    systemPrompt: string, 
    { responseFormat, tools = [] }: AgentOptions = {}
): AgentInstance {

    let agent = agentCache.get(cacheKey);
    if (!agent) {
        agent = createAgent({
            model: modelLlm,
            systemPrompt,
            tools,
            ...(responseFormat && { responseFormat })
        });

        agentCache.set(cacheKey, agent);
    }

    return agent;
}