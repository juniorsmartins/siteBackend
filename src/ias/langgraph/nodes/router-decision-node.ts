import { type BaseMessage } from "langchain";
import { getAgent } from "../agents.ts";
import { AGENT_ROUTES, type AgentRoute } from "../constants.ts";
import { routerDecisionSystemPrompt } from "../prompts.ts";
import { stateSchema } from "../graphs.ts";
import { getEnvironmentVariable } from "../configs.ts";
import { withTimeout } from '../../../utils/general-utils.ts';
import { z } from "zod";

// -------------------------------------------------------------------------------
// NÓ 1: roteador de intenção
// -------------------------------------------------------------------------------

const routerDecisionResponseFormat = z.object({
  route: z.enum(AGENT_ROUTES)
    .describe(
      "Rota 'direct' para conceitos gerais e definições; 'db' para acervo de matérias do Kortex News; 'web' para fatos atuais; 'about' para informações institucionais sobre o Kortex News."
    ),
});

function sliceRecentMessages(messages: readonly BaseMessage[], maxMessages: number): BaseMessage[] {
    if (messages.length <= maxMessages) {
        return [...messages];
    }
    return messages.slice(-maxMessages);
}

export async function routerDecisionNode(state: typeof stateSchema.State): Promise<{ route: AgentRoute }> {

    const model = getEnvironmentVariable("GENERAL_AGENT_MODEL");
    const agent = getAgent("router-decision", model, routerDecisionSystemPrompt, routerDecisionResponseFormat);

    const recentMessages = sliceRecentMessages(state.messages, 10);

    try {
        // Enviamos a instrução de sistema + o histórico de mensagens da conversa
        const decision = await withTimeout(agent.invoke({
            messages: [
                ...recentMessages
            ]
        }), 10_000, "routerDecisionNode");

        // Retorna APENAS o campo da prancheta que este nó altera
        return { route: decision.structuredResponse.route };

    } catch (error) {
        console.info("[routerDecisionNode] falha ao decidir rota:", error);
        return { route: "direct" as const };
    }
}
