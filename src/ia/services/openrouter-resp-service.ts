import { OpenRouter } from "@openrouter/sdk/sdk/index.js";
import { type OpenRouterConfigModel, openRouterConfigured } from '../configs/ia-config.ts';

export class OpenRouterRespService {

    private openRouterConfigModel: OpenRouterConfigModel = openRouterConfigured;
    private openRouter: OpenRouter;

    constructor(configOverride?: Partial<OpenRouterConfigModel>) {
        this.openRouterConfigModel = { ...openRouterConfigured, ...configOverride };
        this.openRouter = new OpenRouter(this.openRouterConfigModel);
    }

    public async generate(task: string) {

        const response = await this.openRouter.responses.send({
            responsesRequest: {
                model: 'nvidia/nemotron-3.5-super-vl:free',
                input: task,
            }
        });

        if (!('output' in response)) { // Verifica se a resposta contém a propriedade 'output' - caso contrário, lança um erro.
            throw new Error('Expected a non-streaming response');
        }

        if (response.status !== 'completed') { // Verifica se a resposta foi concluída - caso contrário, lança um erro.
            throw new Error(response.error?.message ?? `Response ended as ${response.status}`); 
        }

        const message = response.output.find((item) => item.type === 'message');
        const text = message?.content.find((part) => part.type === 'output_text')?.text;
        if (!text) {
            throw new Error(`Empty reply (response ${response.id})`);
        }

        return text;
    }
}