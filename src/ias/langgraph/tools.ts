import { llmSearchModel } from './agents.ts';
import { SystemMessage, HumanMessage } from 'langchain';
import { searchWebPrompt } from './prompts.ts';
import { withTimeout } from '../../utils/general-utils.ts';

export interface GoogleWebSearchResult {
    summary: string;
    sources: Array<{ title: string; uri: string }>;
}

/**
 * Executa uma pesquisa na web usando o recurso nativo de Grounding do Google Search
 */
export async function searchWebWithGoogle(question: string): Promise<GoogleWebSearchResult> {

    const response = await withTimeout(llmSearchModel.invoke([
        new SystemMessage(searchWebPrompt),
        new HumanMessage(question),
    ]), 12_000, "searchWebWithGoogle");

    // 2. Log temporário de diagnóstico para inspecionar o retorno bruto do SDK
    console.info("[DEBUG searchWebWithGoogle] response_metadata:", JSON.stringify(response.response_metadata, null, 2));
    console.info("[DEBUG searchWebWithGoogle] additional_kwargs:", JSON.stringify(response.additional_kwargs, null, 2));

    // Extrai o resumo da resposta do modelo em texto
    const summary = typeof response.content === "string" 
        ? response.content
        : JSON.stringify(response.content);
    
    // Extrai URLs/títulos de grounding quando disponíveis nos metadados da resposta
    const metadata = (response.response_metadata as Record<string, any>) ?? {};
    const chunks: Array<{ web?: { title?: string; uri?: string } }> =
        metadata?.groundingMetadata?.groundingChunks ?? [];

    const uniqueSources = chunks.map((chunk) => ({
        title: chunk.web?.title?.trim() || "Fonte web",
        uri: chunk.web?.uri?.trim() || "",
    }))
    .filter((item) => item.uri.length > 0);

    return { summary, sources: uniqueSources };
}