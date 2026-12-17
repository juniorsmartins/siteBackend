import { OpenRouter } from "@openrouter/sdk";
import {
  openRouterConfigDefaults,
  type OpenRouterRespServiceConfig,
  type OpenRouterRequestConfig
} from '../configs/openrouter-config.ts';

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export class OpenRouterChatService {

    private config: OpenRouterRespServiceConfig;
    private openRouter: OpenRouter;

    constructor(configOverride?: DeepPartial<OpenRouterRespServiceConfig>) {
        this.config = this.mergeServiceConfig(openRouterConfigDefaults, configOverride);
        this.openRouter = new OpenRouter(this.config.client);
    }

    public async generate(
        task: string,
        requestOverride?: DeepPartial<OpenRouterRequestConfig>
    ): Promise<{ model: string; text: string }> {

        const normalizedTask = task?.trim();
        if (!normalizedTask) {
            throw new Error('Task is required');
        }

        const mergedRequest = this.mergeRequestConfig(this.config.requestDefaults, requestOverride);

        const response = await this.openRouter.responses.send({
            responsesRequest: {
                ...mergedRequest,
                input: normalizedTask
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

    private mergeServiceConfig(
        base: OpenRouterRespServiceConfig,
        override?: DeepPartial<OpenRouterRespServiceConfig>
    ): OpenRouterRespServiceConfig {
        if (!override) return base;

        return {
            client: {
                ...base.client,
                ...override.client
            },
            requestDefaults: this.mergeRequestConfig(base.requestDefaults, override.requestDefaults)
        };
    }

    private mergeRequestConfig(
        base: OpenRouterRequestConfig,
        override?: DeepPartial<OpenRouterRequestConfig>
    ): OpenRouterRequestConfig {
        if (!override) return base;

        return {
            ...base,
            ...override,
            provider: {
                ...base.provider,
                ...override.provider,
                sort: {
                ...base.provider?.sort,
                ...override.provider?.sort
                }
            }
        };
    }
}