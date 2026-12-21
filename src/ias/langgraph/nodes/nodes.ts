import { llmRouterDecisionModel, llmGeneralModel } from "../models.ts";
import { SystemMessage, HumanMessage, AIMessage } from "@langchain/core/messages";
import { kortexStateSchema } from "../kortex-graph.ts";
import { escapeRegex } from "../../../utils/general-utils.ts";
import { newsRepository } from "../../../repositories/news-repository.ts";
import { searchWebWithGoogle } from "../tools.ts";
import { type AnswerInputData } from "../answer-schema.ts";
import { AnswerRepository } from "../answer-repository.ts";
import { routerDecisionPrompt, searchKeywordPrompt, editorialAssistantPrompt } from "../prompts.ts";
import { withTimeout } from "../../../utils/general-utils.ts";
import { z } from "zod";

// -------------------------------------------------------------------------------
// NÓ 1: roteador de intenção
// -------------------------------------------------------------------------------

// Schema do roteador com as 3 rotas
const routerDecisionSchema = z.object({
  route: z.enum(["db", "web", "direct"])
    .describe(
      "Rota 'direct' para conceitos gerais e definições; 'db' para acervo do Kortex News; 'web' para fatos atuais."
    ),
});

// NÓ 1: Roteador de intenção
export async function routerDecisionNode(state: typeof kortexStateSchema.State) {

    // 3. Acopla o schema ao modelo 
    const structuredRouter = llmRouterDecisionModel.withStructuredOutput(routerDecisionSchema);

    try {
    // Enviamos a instrução de sistema + o histórico de mensagens da conversa
        const decision = await withTimeout(structuredRouter.invoke([
            new SystemMessage(routerDecisionPrompt),
            ...state.messages, 
        ]), 6_000, "routerDecisionNode");

        // Retorna APENAS os campos da prancheta que este nó altera
        return { route: decision.route };

    } catch (error) {
        return { route: "direct" as const };
    }
}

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

export async function dbSearchNode(state: typeof kortexStateSchema.State) {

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
      context: `Nenhuma matéria encontrada no acervo para o termo "${keyword}".`,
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

// -------------------------------------------------------------------------------
// NÓ 2B: pesquisa externa na Web (Google Search Grounding)
// -------------------------------------------------------------------------------

export async function webSearchNode(state: typeof kortexStateSchema.State) {

  // 1. Sanitização da entrada
  const question = state.question.trim();
  if (!question) {
    return {context: "Pergunta vazia; nenhuma busca na web foi executada.",};
  }

  try {
    // 2. Executa a busca real via Google Search Grounding (em tools.ts)
    const { summary, sources } = await searchWebWithGoogle(question);

    // 3. Deduplicação de URLs para evitar links repetidos no prompt
    const uniqueSources = Array.from(new Map(sources.map((s) => [s.uri, s])).values());

    // 4. Montagem do bloco de referências
    const sourcesBlock = uniqueSources.length > 0
        ? "\n\nFontes:\n" + uniqueSources.map((s, idx) => `[${idx + 1}] ${s.title} - ${s.uri}`).join("\n")
        : "";

    // 5. Atualização parcial do estado compartilhado
    return {
      context: `${summary}${sourcesBlock}`.trim(),
    };

  } catch (error) {
    // 6. Resiliência: não derruba o grafo inteiro se a API externa falhar
    const message = error instanceof Error ? error.message : String(error);
    return {
      context: `Busca web indisponível no momento: (${message}).`,
    };
  }
}

// -------------------------------------------------------------------------------
// NÓ 3: geração da resposta editorial final usando histórico + contexto recuperado
// -------------------------------------------------------------------------------

// Helper para converter response.content em string com segurança
// (em alguns modelos/SDKs, content pode vir como array de blocos em vez de string pura)
export function extractTextContent(content: unknown): string {
  if (typeof content === "string") {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part) {
          return String((part as { text?: unknown }).text ?? "");
        }
        return "";
      })
      .join("")
      .trim();
  }

  return content ? String(content).trim() : "";
}

export async function generateNode(state: typeof kortexStateSchema.State) {

    const sourceLabels: Record<"db" | "web" | "direct", string> = {
        db: "Acervo interno do Kortex News (MongoDB)",
        web: "Pesquisa externa na Web (Google Search)",
        direct: "Conhecimento conceitual direto (sem busca externa)",
    };

    const route = state.route ?? "direct";
    const sourceLabel = sourceLabels[route];

    // 1. Instrução editorial clara para manter o tom jornalístico e evitar invenções
    const systemPrompt = new SystemMessage(editorialAssistantPrompt);

    // 2. Mensagem de apoio com o contexto apurado pelo Nó 2A (db) ou Nó 2B (web)
    const contextMessage = new HumanMessage(
        `Fonte utilizada: ${sourceLabel}\nRota: ${route}\nPergunta atual: ${state.question}\n\nContexto:\n${
            state.context || "Consulta não necessária para pergunta conceitual."
        }`
    );

    // 3. Invoca o modelo passando histórico + contexto
    const response = await llmGeneralModel.invoke([
        systemPrompt,
        ...state.messages,
        contextMessage,
    ]);

    const answerText = extractTextContent(response.content);

    // 4. Atualiza `answer` (para persistência/API) e anexa `AIMessage` (para o checkpointer)
    return {
        answer: answerText,
        messages: [new AIMessage(answerText)], // garante que o próximo turno da conversa tenha a resposta do assistente no histórico.
    };
}

// -------------------------------------------------------------------------------
// NÓ 4: persistência da resposta no MongoDB vinculada ao UUID da conversa
// -------------------------------------------------------------------------------

export async function persistMongoNode(state: typeof kortexStateSchema.State) {

    // 1. Garante um valor concreto ("db" | "web"), eliminando o `undefined` para o TypeScript
    const route: "db" | "web" | "direct" = state.route ?? "direct";

    const payload: AnswerInputData = {
        thread_id: state.threadId,
        question: state.question,
        route,
        context: state.context,
        answer: state.answer
    };

    await AnswerRepository.create(payload);

    return {};
}
