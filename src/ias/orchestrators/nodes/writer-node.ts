import { ArticleValidationResponseFormat } from "../../validations/writer-validation.ts";
import { LEAD, STRUCTURE } from "../../constants/writer-constants.ts";
import { type LangGraphRunnableConfig } from "@langchain/langgraph";
import { writingPrompts } from "../../prompts/writer-prompt.ts";
import { type writerState } from "../../states/writer-state.ts";
import { getAgent } from "../../agents/writer-agent.ts";
import { writerLLM } from "../../llms/writer-llm.ts";
import { HumanMessage } from "langchain";

// NÓ 4: REDATOR. Uma fábrica gera o de notícia e o de opinião.
export function makeWriteNode(product: keyof typeof writingPrompts) {

    return async (state: typeof writerState.State, config: LangGraphRunnableConfig) => {
        
        const agent = getAgent(`write-${product}`, writerLLM, writingPrompts[product], { responseFormat: ArticleValidationResponseFormat });
        const { techniques } = state.briefing;

        // Sem try/catch: se a redação falhar, o erro sobe até o controller.
        const { structuredResponse } = await agent.invoke(
            {
                messages: [new HumanMessage(JSON.stringify({
                    instructions: [LEAD[techniques.typeLead], STRUCTURE[techniques.typeText]],
                    briefing: state.briefing,
                    sources: state.sources,
                }))],
            },
            config
        );

        return { article: ArticleValidationResponseFormat.parse(structuredResponse) };
    }
}
