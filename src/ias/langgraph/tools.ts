import { llmSearchModel } from './agents.ts';
import { SystemMessage, HumanMessage } from 'langchain';
import { searchWebPrompt } from './prompts.ts';
import { withTimeout } from '../../utils/general-utils.ts';
import { getEnvironmentVariable } from './configs.ts';
import { AppError } from '../../errors/app-error.ts';

export interface SearchWebResult {
    summary: string;
    sources: Array<{ title: string; uri: string }>;
}

interface TavilyResponse {
    results: Array<{ title: string; url: string; content: string }>;
}

export async function searchWebWithTavily(question: string): Promise<SearchWebResult> {

    const response = await fetch("https://api.tavily.com/search", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getEnvironmentVariable("TAVILY_API_KEY")}`,
        },
        body: JSON.stringify({ query: question, search_depth: "basic", max_results: 5 }),
        signal: AbortSignal.timeout(12_000), // cancela a requisição se demorar
    });

    if (!response.ok) {
        throw new AppError(`Tavily ${response.status}: ${await response.text()}`, response.status);
    }

    const { results } = (await response.json()) as TavilyResponse;

    return {
        summary: results.length
            ? results.map((r, i) => `[${i + 1}] ${r.title}: ${r.content}`).join("\n\n")
            : "Nenhum resultado encontrado na web.",
            
        sources: results.map((r) => ({ title: r.title, uri: r.url })),
    };
}