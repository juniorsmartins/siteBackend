import { SearchWebSchema, SearchDbSchema, type SearchWebType, type SearchDbType } from "../../validations/writer-validation.ts";
import { enrichNodeSystemPrompt } from "../../prompts/writer-prompt.ts";
import { searchWebClientTool } from "../../tools/search-web-tool.ts";
import { writerState } from "../../states/writer-state.ts";
import { getAgent } from "../../agents/writer-agent.ts";
import { writerLLM } from "../../llms/writer-llm.ts";
import { z } from "zod";

const enrichNodeResponseFormat = z.object({
    searchWeb: SearchWebSchema,
    searchDb: SearchDbSchema
}); 

export async function writerEnrichNode(state: typeof writerState.State): 
    Promise<{ searchWeb: SearchWebType; searchDb: SearchDbType; }> {

    const agent = getAgent("enrich-node", writerLLM, enrichNodeSystemPrompt, enrichNodeResponseFormat, [searchWebClientTool]);

    try {
        const response = await agent.invoke(
            { messages: state.messages.slice(-10) }
        );

        return {
            searchWeb: response.structuredResponse.searchWeb,
            searchDb: response.structuredResponse.searchDb
        };

    } catch (error) {
        console.info("writer-enrich-node error:", error);
        return { searchWeb: [], searchDb: "" };
    }
}