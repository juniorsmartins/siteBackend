import { getAgent } from "../agents.ts";
import { AGENT_ROUTES, type AgentRoute } from "../constants.ts";
import { routerDecisionSystemPrompt } from "../prompts.ts";
import { stateSchema } from "../orchestrator-graph.ts";
import { getEnvironmentVariable } from "../../configs/configs.ts";
import { withTimeout } from "../../../utils/general-utils.ts";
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

export async function routerDecisionNode(state: typeof stateSchema.State): Promise<{ route: AgentRoute; context: string }> {

    const model = getEnvironmentVariable("GENERAL_AGENT_MODEL");
    const agent = getAgent("router-decision", model, routerDecisionSystemPrompt, routerDecisionResponseFormat);

    try {
        const decision = await withTimeout(
            agent.invoke(
                { messages: state.messages.slice(-10) }
            ), 
            8_000, 
            "routerDecisionNode"
        );

        return { route: decision.structuredResponse.route, context: "" };

    } catch (error) {
        console.info("[routerDecisionNode] falha ao decidir rota:", error);
        return { route: "direct", context: "" };
    }
}
