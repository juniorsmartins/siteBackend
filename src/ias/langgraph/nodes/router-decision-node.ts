import { z } from "zod";
import { llmRouterDecisionModel } from "../models.ts";
import { SystemMessage } from "@langchain/core/messages";
import { kortexStateSchema } from "../agent-graph.ts";
import { routerDecisionPrompt } from "../prompts.ts";
import { withTimeout } from "../../../utils/general-utils.ts";
import { AGENT_ROUTES } from "../constants.ts";

// -------------------------------------------------------------------------------
// NÓ 1: roteador de intenção
// -------------------------------------------------------------------------------

// Schema do roteador com as rotas. Garante que a decisão do roteador siga um formato estruturado.
const routerDecisionSchema = z.object({
  route: z.enum(AGENT_ROUTES)
    .describe(
      "Rota 'direct' para conceitos gerais e definições; 'db' para acervo de matérias do Kortex News; 'web' para fatos atuais; 'about' para informações institucionais sobre o Kortex News."
    ),
});

// NÓ 1: Roteador de intenção
export async function routerDecisionNode(state: typeof kortexStateSchema.State) {

    // 3. Acopla o schema ao modelo 
    const structuredRouter = llmRouterDecisionModel.withStructuredOutput(routerDecisionSchema);

    try {
        // Enviamos a instrução de sistema + o histórico de mensagens da conversa
        const decision = await withTimeout(structuredRouter.invoke([
            new SystemMessage(routerDecisionPrompt),
            ...state.messages, 
        ]), 6_000, "routerDecisionNode");

        // Retorna APENAS os campos da prancheta que este nó altera
        return { route: decision.route };

    } catch (error) {
        return { route: "direct" as const };
    }
}
