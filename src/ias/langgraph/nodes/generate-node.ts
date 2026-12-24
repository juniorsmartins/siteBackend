import { stateSchema } from "../graphs.ts";
import { getAgent } from "../agents.ts";
import { HumanMessage, AIMessage, BaseMessage } from "@langchain/core/messages";
import { generateSystemPrompt } from "../prompts.ts";
import { type AgentRoute } from "../constants.ts";
import { MESSAGES_ERROR } from "../../../errors/messages-error.ts";
import { getEnvironmentVariable } from "../configs.ts";
import { withTimeout } from '../../../utils/general-utils.ts';
import { z } from "zod";

// -------------------------------------------------------------------------------
// NÓ 3: geração da resposta editorial final usando histórico + contexto recuperado
// -------------------------------------------------------------------------------

const generateResponseFormat = z.object({
    answer: z.string()
        .trim()
        .min(1)
        .describe("Resposta final em pt-BR."),
});

function sanitizeMessages(messages: readonly BaseMessage[]): BaseMessage[] {
    return messages.filter((msg) => {
       if (typeof msg.content === "string") return msg.content.trim().length > 0;
       if (Array.isArray(msg.content)) return msg.content.length > 0;
       return false;
    });
}

export async function generateNode(state: typeof stateSchema.State) {

    const sourceLabels: Record<AgentRoute, string> = {
        db: "Acervo interno da empresa no banco de dados.",
        web: "Pesquisa externa na Web (Google Search).",
        direct: "Conhecimento conceitual direto (sem busca externa).",
        about: "Informações institucionais sobre a empresa."
    };

    const route = state.route ?? "direct";
    const sourceLabel = sourceLabels[route];

    const contextMessage = new HumanMessage(
        `Fonte utilizada: ${sourceLabel}\nRota: ${route}\nPergunta atual: ${state.question}\n\nContexto:\n${
            state.context || MESSAGES_ERROR.IA.NODES.NO_CONTEXT_NEEDED
        }`
    );

    const historyMessages = sanitizeMessages(state.messages); 
    const messages = [...historyMessages, contextMessage];

    const model = getEnvironmentVariable("GENERAL_AGENT_MODEL");
    const agent = getAgent("generate", model, generateSystemPrompt, generateResponseFormat)

    const response = await withTimeout(agent.invoke(
      { messages }
    ), 12_000, "generateNode");

    // Extrai string limpa do structuredResponse (nunca o objeto `response` inteiro)
    const answerText = response?.structuredResponse?.answer?.trim() || MESSAGES_ERROR.IA.NODES.NO_CONTEXT_NEEDED;

    return {
        answer: answerText,
        messages: [new AIMessage(answerText)]
    };
}
