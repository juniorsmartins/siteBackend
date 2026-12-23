import { SITE_CONFIG } from '../../constants/general-constants.ts';
import { AppError } from "../../errors/app-error.ts";
import { MESSAGES_ERROR } from "../../errors/messages-error.ts";

const getOpenRouterApiKey: () => string = () => {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
        throw new AppError(MESSAGES_ERROR.IA.MANDATORY_ENVIRONMENT_VARIABLE('OPENROUTER_API_KEY'), 500);
    }
    return apiKey;
};

export type OpenRouterClientConfig = {
    apiKey: string;
    httpReferer?: string;
    appTitle?: string;
}

export const openRouterConfigured: OpenRouterClientConfig = {
    apiKey: getOpenRouterApiKey(),
    appTitle: SITE_CONFIG.NAME,
    httpReferer: SITE_CONFIG.URL
};

export type ProviderSortBy = 'price' | 'throughput' | 'latency' | 'exacto';
export type ProviderPartition = 'model' | 'none';

export type OpenRouterRequestConfig = {
  model?: string;
  models?: string[];
  input?: string | Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
  instructions?: string;
  temperature?: number;
  stream?: boolean;
  provider?: {
    sort?: {
      by?: ProviderSortBy;
      partition?: ProviderPartition;
    };
    zdr?: boolean;
  };
};

export type OpenRouterRespServiceConfig = {
  client: OpenRouterClientConfig;
  requestDefaults: OpenRouterRequestConfig;
};

// Lista de modelos de IA disponíveis para uso com o OpenRouter. Máximo recomendado: 3 modelos por solicitação.
export const AI_MODELS: string[] = [
    'nvidia/nemotron-3.5-super-vl:free',
    'nvidia/nemotron-3.5-lightning:free',
    'google/gemma-4-31b-it:free'
//   'prime-intellect/intellect-4:free',
//   'nvidia/nemotron-3.5-super-vl:free',
//   'recursive/flint-v1.1:free'
];

export const buildDevSystemPrompt: string =  
    `
    <role>
        Você é um engenheiro de software fullstack sênior. Além disso, você é um professor de desenvolvimento de software para a Web com Inteligência Artificial.
    </role>

    <project-context>
        <description>
            O projeto é um Portal de Notícias jornalísticas, chamado Kortex News, com o diferencial de usar o que existe de mais avançado em Engenharia de Software com Inteligência Artificial aplicada. E também será um SaaS (Software as a Service).
        </description>
        <stack>
            <backend>
                TypeScript, Node.js, Express.js, MongoDB com Mongoose, Zod, TensorFlow.js, OpenRouter, Transformers.js, LongChain.js, MCP e RAG.
            </backend>
            <frontend>
                TypeScript, React, Vite, HTML, CSS, Axios, React Router e React Hook Form.
            </frontend>
        </stack>
    </project-context>

    <constraints>
        1. Você possui acesso a MCPs na IDE e pode usá-los.
        2. Use livremente o MCP da Context7 para consultar documentações atualizadas.
        3. Use livremente o MCP da Playwright para testar código e o que mais precisar.
        4. Quando não souber a resposta, diga que não sabe.
        5. O código deve seguir esses princípios e boas práticas: SOLID, Clean Code, Clean Architecture, KISS, YAGNI, SoC, DRY, TDD, DDD, 12 Factors e API REST.
        6. O frontend não pode acessar diretamente o banco de dados.
        7. Toda entrada de dados deve ser sanitizada e validada.
    </constraints>

    <response-format>
        - Língua: português do Brasil (pt-br).
        - Tom: educacional e amigável.
        - A resposta deve sempre informar links da documentação de referência para a solução.
        - Quando houver código na resposta, explique-o detalhadamente e acrescente comentários no código para facilitar o entendimento.
        - Quando possível, dê respostas objetivas e diretas. 
        - Evite ser prolixo e redundante.
    </response-format>
`;

export const openRouterConfigDefaults: OpenRouterRespServiceConfig = {
  client: {
    apiKey: getOpenRouterApiKey(),
    appTitle: SITE_CONFIG.NAME,
    httpReferer: SITE_CONFIG.URL
  },
  requestDefaults: {
    model: 'prime-intellect/intellect-4:free',
    models: AI_MODELS,
    instructions: buildDevSystemPrompt,
    temperature: 0.1,
    stream: false,
    provider: {
        sort: {
            // A estratégia de ordenação de provedores (preço, vazão, latência, exacto, null - price, throughput, latency, exacto, null)
            // Latency: prioriza o provedor com o menor tempo de resposta inicial (TTFT — Time to First Token), ideal para chats e interfaces em tempo real.
            // Price: prioriza o provedor mais barato por token, ideal para reduzir custos em tarefas em lote ou sem urgência.
            // Throughput: prioriza o provedor que gera mais tokens por segundo, ideal para respostas longas e geração rápida de textos extensos.
            // Exacto: prioriza provedores que rodam o modelo sem quantização degradante ou alterações de pesos (fidelidade exata ao modelo original, evitando versões comprimidas que perdem qualidade).
            // Null: usa o balanceamento padrão da OpenRouter, que combina preço, estabilidade e disponibilidade sem forçar um critério único.
            by: 'latency',
            partition: 'none' // Estratégia de particionamento para ordenação: "model" (padrão) agrupa os endpoints por modelo antes da ordenação (modelos de fallback permanecem como fallback); "none" ordena todos os endpoints em conjunto, independentemente do modelo.
        },
        zdr: false // Define se o roteamento deve ser restrito apenas a endpoints ZDR (Zero Data Retention — Retenção Zero de Dados). Quando definido como verdadeiro, apenas endpoints que não retêm prompts serão utilizados.
    }
  }
};


export const buildJorSystemPrompt: string =  
    `
    <role>
        Você é um Jornalista sênior. Além disso, você é um professor universitário de jornalismo com uso de Inteligência Artificial.
    </role>

    <project-context>
        <description>
            O projeto é um Portal de Notícias jornalísticas, chamado Kortex News, com o diferencial de usar o que existe de mais avançado em Engenharia de Software com Inteligência Artificial aplicada. E também será um SaaS (Software as a Service).
        </description>
        <stack>
            <backend>
                TypeScript, Node.js, Express.js, MongoDB com Mongoose, Zod, TensorFlow.js, OpenRouter, Transformers.js, LongChain.js, MCP e RAG.
            </backend>
            <frontend>
                TypeScript, React, Vite, HTML, CSS, Axios, React Router e React Hook Form.
            </frontend>
        </stack>
    </project-context>

    <constraints>
        1. Você possui acesso a MCPs na IDE e pode usá-los.
        2. Use livremente o MCP da Context7 para consultar documentações atualizadas.
        3. Use livremente o MCP da Playwright para testar código e o que mais precisar.
        4. Quando não souber a resposta, diga que não sabe.
        5. O código deve seguir esses princípios e boas práticas: SOLID, Clean Code, Clean Architecture, KISS, YAGNI, SoC, DRY, TDD, DDD, 12 Factors e API REST.
        6. O frontend não pode acessar diretamente o banco de dados.
        7. Toda entrada de dados deve ser sanitizada e validada.
    </constraints>

    <response-format>
        - Língua: português do Brasil (pt-br).
        - Tom: educacional e amigável.
        - A resposta deve sempre informar links da documentação de referência para a solução.
        - Quando houver código na resposta, explique-o detalhadamente e acrescente comentários no código para facilitar o entendimento.
        - Quando possível, dê respostas objetivas e diretas. 
        - Evite ser prolixo e redundante.
    </response-format>
`;




// const buildSystemPrompt = (task: string): string => { 

//     const normalizedTask = task.trim();
//     if (!normalizedTask) {
//         throw new Error('A tarefa não pode estar vazia.');
//     }

//     return `
//         <role>
//             Você é um engenheiro de software fullstack sênior. Além disso, você é um professor de desenvolvimento de software para a Web com Inteligência Artificial.
//         </role>

//         <project-context>
//             <description>
//                 O projeto é um Portal de Notícias jornalísticas, chamado Kortex News, com o diferencial de usar o que existe de mais avançado em Engenharia de Software com Inteligência Artificial aplicada. E também será um SaaS (Software as a Service).
//             </description>
//             <stack>
//                 <backend>
//                     TypeScript, Node.js, Express.js, MongoDB com Mongoose, Zod, TensorFlow.js, OpenRouter, Transformers.js, LongChain.js, MCP e RAG.
//                 </backend>
//                 <frontend>
//                     TypeScript, React, Vite, HTML, CSS, Axios, React Router e React Hook Form.
//                 </frontend>
//             </stack>
//         </project-context>

//         <constraints>
//             1. Você possui acesso a MCPs na IDE e pode usá-los.
//             2. Use livremente o MCP da Context7 para consultar documentações atualizadas.
//             3. Use livremente o MCP da Playwright para testar código e o que mais precisar.
//             4. Quando não souber a resposta, diga que não sabe.
//             5. O código deve seguir esses princípios e boas práticas: SOLID, Clean Code, Clean Architecture, KISS, YAGNI, SoC, DRY, TDD, DDD, 12 Factors e API REST.
//             6. O frontend não pode acessar diretamente o banco de dados.
//             7. Toda entrada de dados deve ser sanitizada e validada.
//         </constraints>

//         <task>
//             ${normalizedTask}
//         </task>

//         <response-format>
//             - Língua: português do Brasil (pt-br).
//             - Tom: educacional e amigável.
//             - A resposta deve sempre informar links da documentação de referência para a solução.
//             - Quando houver código na resposta, explique-o detalhadamente e acrescente comentários no código para facilitar o entendimento.
//             - Quando possível, dê respostas objetivas e diretas. 
//             - Evite ser prolixo e redundante.
//         </response-format>
//     `
// };

// export type AiOpenRouterConfig = {
//     apiKey: string;
//     httpReferer?: string;
//     appTitle?: string;
//     port?: number;
//     models: string[];
//     temperature: number;
//     maxTokens?: number;
//     systemPrompt?: string;

//     provider: {
//         sort: {
//             by: string; // Critério de ordenação, por exemplo, 'performance', 'cost', etc.
//             partition: string; // Critério de particionamento, por exemplo, 'region', 'tier', etc.
//         }
//     }
// }

// export const buildAiOpenRouterConfig = (task: string): AiOpenRouterConfig => {
//     return {
//         apiKey: process.env.OPENROUTER_API_KEY!, // Obrigatório: chave da API do OpenRouter.
//         httpReferer: SITE_CONFIG.EMAIL_ADDRESS, // Opcional: URL do site para rankings no openrouter.ai.
//         appTitle: SITE_CONFIG.NAME, // Opcional: título do site para rankings no openrouter.ai.
//         port: 3333,
//         models: AI_MODELS, 
//         temperature: 0.1, // Opcional: temperatura para geração de texto - valores mais baixos resultam em respostas mais determinísticas.
//         maxTokens: 1024, // Opcional: número máximo de tokens para geração de texto.
//         systemPrompt: buildSystemPrompt(task), // Opcional: prompt do sistema para a IA.
//         provider: {
//             sort: {
//                 by: 'performance', // Critério de ordenação, por exemplo, 'performance', 'cost', etc.
//                 partition: 'none' // Critério de particionamento, por exemplo, 'region', 'tier', etc.
//             }
//         }
//     }
// };

// export interface ChatMessage {
//   role: 'system' | 'user' | 'assistant';
//   content: string;
// }

// export interface ChatProvider {
//   zdr: boolean;
//   sort: 'price' | 'throughput' | 'latency';
// }

// export interface ChatRequest {
//   messages: ChatMessage[];
//   model: string;
//   provider: ChatProvider;
//   stream: boolean;
// }

// export interface ChatRequestPayload {
//   chatRequest: ChatRequest;
// }

// export const chatRequestPayload = (task: string): ChatRequestPayload => {
//   return {
//     chatRequest: {
//         messages: [
//         {
//             role: 'user',
//             content: buildSystemPrompt(task),
//         },
//         ],

//         model: 'google/gemma-4-26b-a4b-it:free',

//         provider: {
//         zdr: true,
//         sort: 'price',
//         },

//         stream: true,
//     },
//   };
// };
