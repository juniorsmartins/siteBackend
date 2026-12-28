import { getAgent } from "../agents.ts";
import { HumanMessage } from "@langchain/core/messages";
import { stateSchema } from "../orchestrator-graph.ts";
import { escapeRegex, withTimeout } from "../../../utils/general-utils.ts";
import { newsRepository } from "../../../repositories/news-repository.ts";
import { keywordSystemPrompt } from "../prompts.ts";
import { MESSAGES_ERROR } from "../../../errors/messages-error.ts";
import { getEnvironmentVariable } from "../../configs/configs.ts";
import { z } from "zod";

// -------------------------------------------------------------------------------
// NÓ 2A: busca no acervo interno (MongoDB)
// -------------------------------------------------------------------------------

const keywordResponseFormat = z.object({
    keyword: z.string()
        .trim()
        .min(2)
        .max(60)
        .describe("Apenas 1 a 3 palavras-chave canônicas (nome próprio, entidade ou tema central) para $regex em 'conteudo'. Sem verbos, artigos, pontuação ou frases.")
});

export async function searchDbNode(state: typeof stateSchema.State): Promise<{ context: string }> {

    const question = state.question.trim();
    if (!question) {
        return { context: MESSAGES_ERROR.IA.NODES.QUESTION_NOT_PROVIDED };
    }

    try {
        const model = getEnvironmentVariable("GENERAL_AGENT_MODEL");
        const agent = getAgent("search-db", model, keywordSystemPrompt, keywordResponseFormat);

        const result = await withTimeout(
            agent.invoke(
                { messages: [new HumanMessage(question)] }
            ), 
            15_000, 
            "searchDbNode"
        );

        const keyword = result?.structuredResponse?.keyword;
        if (!keyword) {
            return { context: MESSAGES_ERROR.IA.NODES.KEYWORD_NOT_PROVIDED };
        }

        const [news] = await newsRepository.searchOffsetBased({
            filters: {
                conteudo: { $regex: escapeRegex(keyword), $options: "i" }
            },
            skipPage: 0,
            numLimitItemsPerPage: 3,
        });

        if (!news?.length) {
            return { context: MESSAGES_ERROR.IA.NODES.NO_REFERENCE_FOUND_IN_DATABASE(keyword) };
        }

        const context = news.map((item, index) =>
            `[${index + 1}] ${item.titulo} (${item.editoria})\nResumo: ${item.linhaFina ?? ""}\nTrecho: ${(item.conteudo ?? "").slice(0, 500)}`
        ).join("\n\n");

        return { context };

    } catch (error) {
        console.error("[searchDbNode]", error);
        return { context: MESSAGES_ERROR.IA.NODES.DB_SEARCH_UNAVAILABLE };
    }
}
