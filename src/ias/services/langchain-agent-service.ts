import { deepAgent } from "../langchain/agents.ts";

export interface ILangchainDeepAgentService {
    agentAction(task: string): Promise<string>;
}

export class LangchainDeepAgentService implements ILangchainDeepAgentService {

    public async agentAction(task: string): Promise<string> {

        const deepAgentResult = await deepAgent.invoke(
                { messages: [{ role: "user", content: task }] },
                { configurable: { thread_id: "great-gatsby-da" } },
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
    }
}