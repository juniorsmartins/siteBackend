import { OpenRouter } from "@openrouter/sdk";
import { AI_MODELS, type OpenRouterConfigModel, openRouterConfigured, buildDevSystemPrompt } from '../configs/ia-config.ts';

export class OpenRouterRespService {

    private openRouterConfigModel: OpenRouterConfigModel;
    private openRouter: OpenRouter;

    constructor(configOverride?: Partial<OpenRouterConfigModel>) {
        this.openRouterConfigModel = { ...openRouterConfigured, ...configOverride };
        this.openRouter = new OpenRouter(this.openRouterConfigModel);
    }

    public async generate(task: string): Promise<{ model: string; text: string }> {

        const response = await this.openRouter.responses.send({
            responsesRequest: {
                model: 'nvidia/nemotron-3.5-super-vl:free',
                models: AI_MODELS,
                input: [
                    {
                        content: task,
                        role: 'user'
                    }
                ],
                instructions: buildDevSystemPrompt,
                temperature: 0.1,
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
                },
                stream: false 
            }
        });

        if (!('output' in response)) { // Verifica se a resposta contém a propriedade 'output' - caso contrário, lança um erro.
            throw new Error('Expected a non-streaming response');
        }

        if (response.status !== 'completed') { // Verifica se a resposta foi concluída - caso contrário, lança um erro.
            throw new Error(response.error?.message ?? `Response ended as ${response.status}`); 
        }

        const message = [...response.output].reverse().find((item) => item.type === 'message');
        const text = message?.content.find((part) => part.type === 'output_text')?.text;

        if (!text) {
            throw new Error(`Empty reply (response ${response.id})`);
        }

        return { 
            model: response.model, 
            text 
        };
    }
}