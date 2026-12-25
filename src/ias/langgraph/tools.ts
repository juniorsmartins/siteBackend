import { getEnvironmentVariable } from './configs.ts';
import { AppError } from '../../errors/app-error.ts';
import { tavily, TavilyKeylessLimitError } from '@tavily/core';
import { MESSAGES_ERROR } from '../../errors/messages-error.ts';
import { withTimeout } from '../../utils/general-utils.ts';

export interface SearchWebResult {
    summary: string;
    sources: Array<{ title: string; uri: string; }>;
}

function formatDate(value?: string): string {
    const date = value ? new Date(value) : null;
    return date && !Number.isNaN(date.getTime())
        ? date.toLocaleDateString("pt-BR", { timeZone: "UTC" })
        : "não informada";
}

export async function webSearchTool(question: string): Promise<SearchWebResult> {

    if (!question.trim()) {
        return { summary: "", sources: [] as Array<{ title: string; uri: string; publishedDate?: string | null }> };
    }

    const apiKey = getEnvironmentVariable("TAVILY_API_KEY");

    try {
        const client = tavily({ apiKey });
        const { results } = await client.search(question, {
                searchDepth: "basic",
                topic: "general",
                timeRange: "month",
                includePublishedDate: true,
                maxResults: 5,
                timeout: 12
            });

        return {
            summary: results.length
                ? results.map((r, i) => `[${i + 1}] ${r.title} (data de publicação: ${formatDate(r.publishedDate)})\n${r.content}`).join("\n\n")
                : "Nenhum resultado encontrado na web.",

            sources: results.map((r) => ({ title: r.title, uri: r.url })),
        };

    } catch (error) {
        if (error instanceof TavilyKeylessLimitError)
            throw new AppError(MESSAGES_ERROR.IA.TOOLS.TAVILY_LIMIT_REACHED, 429);
        throw new AppError(MESSAGES_ERROR.IA.TOOLS.TAVILY_SEARCH_ERROR(error), 500);
    }
}

// const response = await fetch("https://api.tavily.com/search", {
//     method: "POST",
//     headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${getEnvironmentVariable("TAVILY_API_KEY")}`,
//     },
//     body: JSON.stringify({ query: question, search_depth: "basic", max_results: 5 }),
//     signal: AbortSignal.timeout(12_000), // cancela a requisição se demorar
// });