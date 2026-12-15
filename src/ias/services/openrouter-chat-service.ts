import { OpenRouter } from '@openrouter/sdk';

export class OpenRouterService {

    public async generate(task: string) {

        const openRouter = new OpenRouter();
        const result = await openRouter.chat.send({
            chatRequest: {
                messages: [
                    {
                        role: "user",
                        content: task,
                    },
                ],
                model: "nvidia/nemotron-3.5-super-vl:free",
                provider: {
                    zdr: false,
                    sort: "price",
                },
                stream: false,
            }
        }); 
        console.log(result);
        return result;
    }
}