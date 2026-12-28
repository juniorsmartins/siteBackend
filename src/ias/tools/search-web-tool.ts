import { tavily, TavilyKeylessLimitError } from '@tavily/core';
import { MESSAGES_ERROR } from '../../errors/messages-error.ts';
import { getEnvironmentVariable } from '../configs/configs.ts';
import { AppError } from '../../errors/app-error.ts';
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import type { SearchWebType } from '../validations/writer-validation.ts';

export const searchWebClientTool = tool(
    async ({ query }) => JSON.stringify(await searchWebTool(query)),
    {
        name: "search_web",
        description: "Pesquisa informações na web (internet).",
        schema: z.object({
            query: z.string().min(2).describe("Termos da busca"),
        }),
    }
)

async function searchWebTool(query: string): Promise<SearchWebType> {

    const tavilyApiKey = getEnvironmentVariable("TAVILY_API_KEY");

    try {
        const client = tavily({ apiKey: tavilyApiKey });
        const response = await client.search(query, {
            searchDepth: "advanced", // Usei a profundidade avançada para obter resultados mais detalhados
            topic: "general", // Defini o tópico como geral para abranger uma ampla gama de assuntos
            // timeRange: "year", // Limitei a busca ao último ano
            includePublishedDate: true, // Incluo a data de publicação nos resultados
            maxResults: 5, // Limito o número máximo de resultados a 15
            timeout: 12, // Defino o tempo limite da busca para 12 segundos
            includeAnswer: true, // Incluo a resposta nos resultados - útil para obter uma síntese direta da informação encontrada
            // includeRawContent: "markdown" // Incluo o conteúdo bruto em formato Markdown nos resultados - útil para obter o conteúdo completo sem formatação adicional
        });

        console.info("\n\n\nTavily search response: \n\n", response);

        return {
            results: response.results.map((item) => ({
                title: item.title?.slice(0, 250),
                url: item.url,
                content: item.content?.slice(0, 500),
                publishedDate: item.publishedDate,
                score: item.score,
            })),
            answer: response.answer ?? "",
        }

    } catch (error) {
        if (error instanceof TavilyKeylessLimitError)
            throw new AppError(MESSAGES_ERROR.IA.TOOLS.TAVILY_LIMIT_REACHED, 429);
        throw new AppError(MESSAGES_ERROR.IA.TOOLS.TAVILY_SEARCH_ERROR(error), 500);
    }
}
