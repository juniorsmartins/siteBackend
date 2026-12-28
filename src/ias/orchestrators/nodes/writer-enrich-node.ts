import { SearchWebSchema, SearchDbSchema, type SearchWebType, type SearchDbType } from "../../validations/writer-validation.ts";
import { enrichNodeSystemPrompt } from "../../prompts/writer-prompt.ts";
import { searchWebClientTool } from "../../tools/search-web-tool.ts";
import { writerState } from "../../states/writer-state.ts";
import { getAgent } from "../../agents/writer-agent.ts";
import { writerLLM } from "../../llms/writer-llm.ts";
import { z } from "zod";

const enrichNodeResponseFormat = z.object({
    searchWeb: SearchWebSchema
}); 

export async function writerEnrichNode(state: typeof writerState.State): 
    Promise<{ searchWeb: SearchWebType; }> {

    const agent = getAgent("enrich-node", writerLLM, enrichNodeSystemPrompt, enrichNodeResponseFormat, [searchWebClientTool]);

    try {
        const response = await agent.invoke(
            { messages: state.messages.slice(-1) }
        );

        return {
            searchWeb: response.structuredResponse.searchWeb
        };

    } catch (error) {
        console.info("writer-enrich-node error:", error);
        return { searchWeb: { results: [], answer: "" } };
    }
}