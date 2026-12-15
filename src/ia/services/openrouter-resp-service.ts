import { OpenRouter } from "@openrouter/sdk";
import { AI_MODELS, type OpenRouterConfigModel, openRouterConfigured, buildDevSystemPrompt } from '../configs/ia-config.ts';

export class OpenRouterRespService {

    private openRouterConfigModel: OpenRouterConfigModel;
    private openRouter: OpenRouter;

    constructor(configOverride?: Partial<OpenRouterConfigModel>) {
        this.openRouterConfigModel = { ...openRouterConfigured, ...configOverride };
        this.openRouter = new OpenRouter(this.openRouterConfigModel);
    }

    public async generate(task: string): Promise<string> {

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
                        by: 'latency', // A estratégia de ordenação de provedores (preço, vazão, latência, exacto, null)
                        partition: 'none' // Estratégia de particionamento para ordenação: "model" (padrão) agrupa os endpoints por modelo antes da ordenação (modelos de fallback permanecem como fallback); "none" ordena todos os endpoints em conjunto, independentemente do modelo.
                    },
                    zdr: false // Desativa o Zero Downtime Routing - garante que as requisições não sejam redirecionadas automaticamente em caso de indisponibilidade do provedor.
                }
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

        return text;
    }
}