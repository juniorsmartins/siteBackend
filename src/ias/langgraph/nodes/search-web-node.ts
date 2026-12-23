import { kortexStateSchema } from "../agent-graph.ts";
import { searchWebWithGoogle } from "../tools.ts";
import { MESSAGES_ERROR } from "../../../errors/messages-error.ts";

// -------------------------------------------------------------------------------
// NÓ 2B: pesquisa externa na Web (Google Search Grounding)
// -------------------------------------------------------------------------------

export async function searchWebNode(state: typeof kortexStateSchema.State) {

  // 1. Sanitização da entrada
  const question = state.question.trim();
  if (!question) {
    return {context: "Pergunta vazia; nenhuma busca na web foi executada.",};
  }

  try {
    // 2. Executa a busca real via Google Search Grounding (em tools.ts)
    const { summary, sources } = await searchWebWithGoogle(question);

    // 3. Deduplicação de URLs para evitar links repetidos no prompt
    const uniqueSources = Array.from(new Map(sources.map((s) => [s.uri, s])).values());

    // 4. Montagem do bloco de referências
    const sourcesBlock = uniqueSources.length > 0
        ? "\n\nFontes:\n" + uniqueSources.map((s, idx) => `[${idx + 1}] ${s.title} - ${s.uri}`).join("\n")
        : "";

    // 5. Atualização parcial do estado compartilhado
    return {
      context: `${summary}${sourcesBlock}`.trim(),
    };

  } catch (error) {
    // 6. Resiliência: não derruba o grafo inteiro se a API externa falhar
    const message = error instanceof Error ? error.message : String(error);
    return {
      context: MESSAGES_ERROR.IA.NODES.WEB_SEARCH_UNAVAILABLE
    };
  }
}
