import { deepAgentGoogleGenAi, agentGoogleGenAi, agentChatGoogle } from "../langchain/agents.ts";
import { AppError } from "../../errors/app-error.ts";

export interface ILangchainDeepAgentService {
    agentAction(task: string, threadId?: string): Promise<string>;
}

export class LangchainDeepAgentService implements ILangchainDeepAgentService {

    public async agentAction(task: string, threadId?: string): Promise<string> {

        try {
            const deepAgentResult = await agentGoogleGenAi.invoke(
                { messages: [{ role: "user", content: task }] },
                { 
                    configurable: { thread_id: threadId ?? crypto.randomUUID() },
                    signal: AbortSignal.timeout(120_000) 
                },
            );

            const lastMessage = deepAgentResult.messages.at(-1);

            if (!lastMessage) {
                return "";
            }

            if (typeof lastMessage.content === "string") {
                return lastMessage.content;
            }

            return lastMessage.content
                .map((block) => ("text" in block ? block.text : ""))
                .join("");

        } catch (error: any) {
            if (error?.statusCode === 429 || error?.code === 429) {
                throw new AppError("Limite diário de requisições da IA atingido. Tente novamente mais tarde.", 429);
            }
            throw error;
        }
    }
}