import { EvaluationValidationResponseFormat } from "../../validations/writer-validation.ts";
import { TARGET_SOURCES } from "../../constants/writer-constants.ts";
import { type LangGraphRunnableConfig } from "@langchain/langgraph";
import { evaluatePrompt } from "../../prompts/writer-prompt.ts";
import { type writerState } from "../../states/writer-state.ts";
import { getAgent } from "../../agents/writer-agent.ts";
import { writerLLM } from "../../llms/writer-llm.ts";
import { HumanMessage } from "langchain";

// NÓ 2: AVALIADOR. É um agente sem ferramentas: só lê e julga.
export async function writerEvaluateNode(state: typeof writerState.State, config: LangGraphRunnableConfig) {

    // Sem links novos não há o que avaliar (economiza uma chamada ao LLM).
    if (!state.candidates.length) {
        return { feedback: "Nenhum link novo. Tente outros termos e ângulos." };
    }

    const agent = getAgent("evaluate", writerLLM, evaluatePrompt, { responseFormat: EvaluationValidationResponseFormat });

    try {
        const { structuredResponse } = await agent.invoke(
            {
                messages: [new HumanMessage(JSON.stringify({
                    briefing: state.briefing,
                    approved: state.sources.map(({ title, url }) => ({ title, url })),
                    candidates: state.candidates,
                }))],
            },
            config
        );

        const { approvedUrls, feedback } = EvaluationValidationResponseFormat.parse(structuredResponse);

        // Filtra a lista real: um link inventado pelo modelo nunca entra.
        const approved = state.candidates.filter((s) => approvedUrls.includes(s.url));

        return {
            sources: [...state.sources, ...approved].slice(0, TARGET_SOURCES),
            candidates: [],   // já avaliados
            feedback,
        };

    } catch (error) {
        console.error("[evaluate]", error);
        return { candidates: [] };  // sem avaliação, não aproveita os links
    }
}
