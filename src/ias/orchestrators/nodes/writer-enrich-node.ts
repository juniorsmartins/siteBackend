import { SearchWebSchema, SearchDbSchema } from "../../validations/writer-validation.ts";
import { enrichNodeSystemPrompt } from "../../prompts/writer-prompt.ts";
import { writerState } from "../../states/writer-state.ts";
import { getAgent } from "../../agents/writer-agent.ts";
import { writerLLM } from "../../llms/writer-llm.ts";
import { z } from "zod";

const enrichNodeResponseFormat = z.object({
    searchWeb: SearchWebSchema,
    searchDb: SearchDbSchema
}); 

export async function writerEnrichNode(state: typeof writerState.State): Promise<void> {

    const agent = getAgent("enrich-node", writerLLM, enrichNodeSystemPrompt, enrichNodeResponseFormat);

    try {
        const response = await agent.invoke(
            { messages: state.messages.slice(-10) }
        );

    } catch (error) {

    }
}