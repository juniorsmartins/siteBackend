import { HumanMessage, ToolMessage, AIMessage, type BaseMessage } from "langchain";
import { type SourceType } from "../../validations/writer-validation.ts";
import { searchWebClientTool } from "../../tools/search-web-tool.ts";
import { type LangGraphRunnableConfig } from "@langchain/langgraph";
import { researchPrompts } from "../../prompts/writer-prompt.ts";
import { writerState } from "../../states/writer-state.ts";
import { getAgent } from "../../agents/writer-agent.ts";
import { writerLLM } from "../../llms/writer-llm.ts";

// NÓ 1: PESQUISADOR.
// "makeResearchNode" é uma fábrica: recebe a editoria e devolve a função do nó.
// Assim, um só código gera os três pesquisadores (geral, esportes, política).
export function makeResearchNode(section: keyof typeof researchPrompts) {

    return async (state: typeof writerState.State, config: LangGraphRunnableConfig) => {

        // 1. Monta o agente. 
        const agent = getAgent(`research-${section}`, writerLLM, researchPrompts[section], { tools: [searchWebClientTool] });

        let found: SourceType[] = [];
        let queries: string[] = [];
        
        try {
            // 2. Entraga a tarefa ao agente. Repassar o 'config' faz herdar a memória.
            const { messages } = await agent.invoke(
                {
                    messages: [new HumanMessage(JSON.stringify({
                        today: new Date().toLocaleDateString("pt-BR", { timeZone: "America/Cuiaba" }),
                        briefing: state.briefing,
                        feedback: state.feedback,          // o que o avaliador pediu
                        previousQueries: state.queries,    // o que já foi buscado
                    }))],
                },
                config
            );

            // 3. Pega os links exatos (artifact) de cada uso da ferramenta.
            //    O modelo não os reescreve, então não altera URL nem data.
            found = messages.flatMap((m: BaseMessage) =>
                ToolMessage.isInstance(m) && Array.isArray(m.artifact) ? (m.artifact as SourceType[]) : []
            );

            // 4. Anota as consultas que o agente decidiu fazer.
            queries = messages.flatMap((m: BaseMessage) =>
                AIMessage.isInstance(m) ? (m.tool_calls ?? []).flatMap((c) => c.args.query ?? []) : []
            );

        } catch (error) {
            console.error(`[research-${section}]`, error);
        }

        // 5. Remove links repetidos e os que já passaram pelo avaliador.
        const seen = new Set(state.seenUrls);
        const candidates = [...new Map(found.map((s) => [s.url, s])).values()].filter((s) => !seen.has(s.url));

        // 6. Devolve só o que muda na prancheta
        return {
            candidates,
            seenUrls: [...state.seenUrls, ...candidates.map((s) => s.url)],
            queries: [...state.queries, ...queries],
            iterations: state.iterations + 1
        };
    }
}

// export async function writerEnrichNode(state: typeof writerState.State): 
//     Promise<{ searchWeb: SearchWebType; }> {

//     const agent = getAgent("enrich-node", writerLLM, enrichNodeSystemPrompt, SearchWebResponseFormat, [searchWebClientTool]);

//     try {
//         const response = await agent.invoke(
//             { messages: state.messages.slice(-1) }
//         );

//         return {
//             searchWeb: response.structuredResponse ?? { results: [] }
//         };

//     } catch (error) {
//         console.info("writer-enrich-node error:", error);
//         return { searchWeb: { results: [] } };
//     }
// }