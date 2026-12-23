import { llmGeneralModel } from "../models.ts";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { kortexStateSchema } from "../agent-graph.ts";
import { escapeRegex } from "../../../utils/general-utils.ts";
import { newsRepository } from "../../../repositories/news-repository.ts";
import { searchKeywordPrompt } from "../prompts.ts";
import { z } from "zod";
import { MESSAGES_ERROR } from "../../../errors/messages-error.ts";

// -------------------------------------------------------------------------------
// NÓ 2A: busca no acervo interno (MongoDB)
// -------------------------------------------------------------------------------

const searchKeywordSchema = z.object({
  keyword: z.string()
    .trim()
    .min(2)
    .max(50)
    .describe("Apenas 1 a 3 palavras-chave canônicas (nome próprio, entidade ou tema central) para $regex em 'conteudo'. Sem verbos, artigos, pontuação ou frases.")
});

export async function searchDatabaseNode(state: typeof kortexStateSchema.State) {

  // 1. Refina a pergunta do usuário em um termo de busca curto
  const keywordExtractor = llmGeneralModel.withStructuredOutput(searchKeywordSchema);
  const { keyword } = await keywordExtractor.invoke([
    new SystemMessage(searchKeywordPrompt),
    new HumanMessage(state.question),
  ]);

  // 2. Escapa caracteres especiais para evitar regex inválido/ReDoS
  const safeKeyword = escapeRegex(keyword.trim() || state.question.trim());

  // 3. Busca usando apenas o filtro de `conteudo` (mais abrangente)
  const [news] = await newsRepository.searchOffsetBased({
    filters: {
      conteudo: { $regex: safeKeyword, $options: "i" }
    },
    skipPage: 0,
    numLimitItemsPerPage: 3,
  });

  if (!news || news.length === 0) {
    return {
      context: MESSAGES_ERROR.IA.NODES.NO_REFERENCE_FOUND_IN_DATABASE(keyword),
    };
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
