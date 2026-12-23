import { kortexStateSchema } from "../agent-graph.ts";
import { llmGeneralModel } from "../models.ts";
import { SystemMessage, HumanMessage, AIMessage } from "@langchain/core/messages";
import { editorialAssistantPrompt } from "../prompts.ts";
import { type AgentRoute } from "../constants.ts";
import { MESSAGES_ERROR } from "../../../errors/messages-error.ts";

// -------------------------------------------------------------------------------
// NÓ 3: geração da resposta editorial final usando histórico + contexto recuperado
// -------------------------------------------------------------------------------

// Helper para converter response.content em string com segurança
// (em alguns modelos/SDKs, content pode vir como array de blocos em vez de string pura)
export function extractTextContent(content: unknown): string {
  if (typeof content === "string") {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part) {
          return String((part as { text?: unknown }).text ?? "");
        }
        return "";
      })
      .join("")
      .trim();
  }

  return content ? String(content).trim() : "";
}

export async function generateNode(state: typeof kortexStateSchema.State) {

    const sourceLabels: Record<AgentRoute, string> = {
        db: "Acervo interno da empresa no banco de dados.",
        web: "Pesquisa externa na Web (Google Search).",
        direct: "Conhecimento conceitual direto (sem busca externa).",
        about: "Informações institucionais sobre a empresa."
    };

    const route = state.route ?? "direct";
    const sourceLabel = sourceLabels[route];

    // 1. Instrução editorial clara para manter o tom jornalístico e evitar invenções
    const systemPrompt = new SystemMessage(editorialAssistantPrompt);

    // 2. Mensagem de apoio com o contexto apurado pelo Nó 2A (db) ou Nó 2B (web) ou Nó 2C (about)
    const contextMessage = new HumanMessage(
        `Fonte utilizada: ${sourceLabel}\nRota: ${route}\nPergunta atual: ${state.question}\n\nContexto:\n${
            state.context || MESSAGES_ERROR.IA.NODES.NO_CONTEXT_NEEDED
        }`
    );

    // 3. Invoca o modelo passando histórico + contexto
    const response = await llmGeneralModel.invoke([
        systemPrompt,
        ...state.messages,
        contextMessage,
    ]);

    const answerText = extractTextContent(response.content);

    // 4. Atualiza `answer` (para persistência/API) e anexa `AIMessage` (para o checkpointer)
    return {
        answer: answerText,
        messages: [new AIMessage(answerText)], // garante que o próximo turno da conversa tenha a resposta do assistente no histórico.
    };
}
