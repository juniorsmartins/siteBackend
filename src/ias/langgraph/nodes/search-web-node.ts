import { stateSchema } from "../orchestrator-graph.ts";
import { webSearchTool } from "../tools/tools.ts";
import { MESSAGES_ERROR } from "../../../errors/messages-error.ts";

// -------------------------------------------------------------------------------
// NÓ 2B: pesquisa externa na Web (Google Search Grounding)
// -------------------------------------------------------------------------------

export async function searchWebNode(state: typeof stateSchema.State): Promise<{ context: string }> {

    const question = state.question.trim();
    if (!question) {
        return {context: MESSAGES_ERROR.IA.NODES.QUESTION_NOT_PROVIDED };
    }

    try {
        const { summary, sources } = await webSearchTool(question);

        const uniqueSources = [...new Map(sources.map((s) => [s.uri, s])).values()];

        const sourcesBlock = uniqueSources.length
            ? "\n\nFontes:\n" + uniqueSources.map((s, i) => `[${i + 1}] ${s.title} - ${s.uri}`).join("\n")
            : "";

        return {
            context: `${summary}${sourcesBlock}`.trim(),
        };
        
    } catch (error) {
        console.error("[searchWebNode]", error);
        return {
          context: MESSAGES_ERROR.IA.NODES.WEB_SEARCH_UNAVAILABLE
        };
    }
}
