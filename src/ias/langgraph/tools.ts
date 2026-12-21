import { llmSearchModel } from './models.ts';
import { SystemMessage, HumanMessage } from 'langchain';
import { searchWebPrompt } from './prompts.ts';

export interface GoogleWebSearchResult {
    summary: string;
    sources: Array<{ title: string; uri: string }>;
}

/**
 * Executa uma pesquisa na web usando o recurso nativo de Grounding do Google Search
 */
export async function searchWebWithGoogle(question: string): Promise<GoogleWebSearchResult> {

    const response = await llmSearchModel.invoke([
        new SystemMessage(searchWebPrompt),
        new HumanMessage(question),
    ]);

    // Extrai o resumo da resposta do modelo em texto
    const summary = typeof response.content === "string" 
        ? response.content
        : JSON.stringify(response.content);
    
    // Extrai URLs/títulos de grounding quando disponíveis nos metadados da resposta
    const metadata = (response.response_metadata as Record<string, any>) ?? {};
    const chunks: Array<{ web?: { title?: string; uri?: string } }> =
        metadata?.groundingMetadata?.groundingChunks ?? [];

    const sources = chunks.map((chunk) => ({
        title: chunk.web?.title?.trim() || "Fonte web",
        uri: chunk.web?.uri?.trim() || "",
    }))
    .filter((item) => item.uri.length > 0);

    return { summary, sources };
}