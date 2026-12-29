import { type SourceType } from '../validations/writer-validation.ts';
import { MESSAGES_ERROR } from '../../errors/messages-error.ts';
import { tavily, TavilyKeylessLimitError } from '@tavily/core';
import { getEnvironmentVariable } from '../configs/configs.ts';
import { AppError } from '../../errors/app-error.ts';
import { tool } from "@langchain/core/tools";
import { z } from "zod";

export const searchWebClientTool = tool(
    async ({ query }) => { return await searchWebTool(query); },
    {
        name: "search_web",
        description: "Pesquisa informações na web (internet). Retorna resultados estruturados com title, url, content, publishedDate e score.",
        schema: z.object({
            query: z.string().min(2).describe("Termos da busca. Seja específico e direto."),
        }),
    }
)

async function searchWebTool(query: string): Promise<SourceType[]> {

    const tavilyApiKey = getEnvironmentVariable("TAVILY_API_KEY");

    try {
        const client = tavily({ apiKey: tavilyApiKey });

        const response = await client.search(query.slice(0, 400), {
            searchDepth: "advanced", // Usei a profundidade avançada para obter resultados mais detalhados
            topic: "general", // Defini o tópico como geral para abranger uma ampla gama de assuntos
            // timeRange: "year", // Limitei a busca ao último ano
            includePublishedDate: true, // Incluo a data de publicação nos resultados
            maxResults: 10, // Limito o número máximo de resultados
            timeout: 12, // Defino o tempo limite da busca para 12 segundos
            search_size: false,
            includeAnswer: false, 
            includeRawContent: false,
            includeFavicon: false,
            includeImages: false,
            includeUsage: true
        });

        console.info("\n\n\nTavily search response: \n\n", response);

        return response.results.map((item) => ({
                title: item.title,
                url: item.url,
                content: item.content.slice(0, 1000),
                publishedDate: item.publishedDate
            }));

    } catch (error) {
        if (error instanceof TavilyKeylessLimitError)
            throw new AppError(MESSAGES_ERROR.IA.TOOLS.TAVILY_LIMIT_REACHED, 429);
        throw new AppError(MESSAGES_ERROR.IA.TOOLS.TAVILY_SEARCH_ERROR(error), 500);
    }
}
