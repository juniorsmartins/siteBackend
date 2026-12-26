import { AsyncLocalStorageProviderSingleton } from "@langchain/core/singletons";
import { createAgent } from 'langchain';
import { z } from "zod";

// export const llmSearchModel = new ChatGoogle({
//   model: getEnvironmentVariable("GEMINI_SEARCH_MODEL"), 
//   apiKey: getEnvironmentVariable("GOOGLE_API_KEY"),
//   platformType: "gai", 
//   temperature: 0.1,
//   store: true
// }).bindTools([{ googleSearch: {} }]);

type AgentInstance = Pick<ReturnType<typeof createAgent>, "invoke">;
const agentCache = new Map<string, AgentInstance>();

// (defesa): o agente roda sem herdar o "store" do grafo, seja o seu
// ou o do servidor "langgraph dev". Sem isso, o ChatGoogle o envia ao Gemini
// (erro 400). Callbacks, tags, metadados e sinal são mantidos.
function withoutStore<T>(run: () => T): T {
    const { store, ...config } = AsyncLocalStorageProviderSingleton.getRunnableConfig() ?? {};
    return AsyncLocalStorageProviderSingleton.runWithConfig(config, run);
}

export function getAgent(cacheKey: string, model: string, systemPrompt: string, responseFormat: z.ZodType): AgentInstance {

    let agent = agentCache.get(cacheKey);

    if (!agent) {
        const inner = createAgent({ model, systemPrompt, responseFormat });
        agent = {
            invoke: (...args) => withoutStore(() => inner.invoke(...args)), // Executa o agente sem herdar o "store" do grafo
        };

        agentCache.set(cacheKey, agent);
    }

    return agent;
}
