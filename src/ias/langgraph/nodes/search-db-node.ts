import { getAgent } from "../agents.ts";
import { HumanMessage } from "@langchain/core/messages";
import { stateSchema } from "../graphs.ts";
import { escapeRegex, withTimeout } from "../../../utils/general-utils.ts";
import { newsRepository } from "../../../repositories/news-repository.ts";
import { keywordSystemPrompt } from "../prompts.ts";
import { MESSAGES_ERROR } from "../../../errors/messages-error.ts";
import { getEnvironmentVariable } from "../configs.ts";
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

    const model = getEnvironmentVariable("GENERAL_AGENT_MODEL");
    const agent = getAgent("search-database", model, keywordSystemPrompt, keywordResponseFormat);

    const question = state.question?.trim();
    if (!question) {
        return { context: MESSAGES_ERROR.IA.NODES.QUESTION_NOT_PROVIDED };
    }
  
    const result = await withTimeout(agent.invoke({
        messages: [new HumanMessage(question)]
    }), 8_000, "searchDbNode");

    const keyword = result?.structuredResponse?.keyword;
    if (!keyword) {
        return { context: MESSAGES_ERROR.IA.NODES.KEYWORD_NOT_PROVIDED };
    }
    const safeKeyword = escapeRegex(keyword);

    // 3. Busca usando apenas o filtro de `conteudo` (mais abrangente)
    const [news] = await newsRepository.searchOffsetBased({
        filters: {
            conteudo: { $regex: safeKeyword, $options: "i" }
        },
        skipPage: 0,
        numLimitItemsPerPage: 3,
    });

    if (!news || news.length === 0) {
        return { context: MESSAGES_ERROR.IA.NODES.NO_REFERENCE_FOUND_IN_DATABASE(safeKeyword) };
    }

    // 4. Formata um contexto enxuto para o nó de geração
    const formattedContext = news.map((news, index) =>
        `[${index + 1}] ${news.titulo} (${news.editoria})\nResumo: ${
          news.linhaFina ?? ""
        }\nTrecho: ${(news.conteudo ?? "").slice(0, 500)}`
    )
    .join("\n\n");

    return { context: formattedContext };
}
