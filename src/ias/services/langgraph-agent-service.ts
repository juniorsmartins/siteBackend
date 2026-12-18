import { stateGraph } from "../langgraph/graph-agents.ts";

export interface ILangGraphAgentService {
    performTask(task: string): Promise<any>;
}

export class LangGraphAgentService implements ILangGraphAgentService {

    public async performTask(task: string): Promise<any> {
        // Implement the task performing logic here
        const result = await stateGraph.invoke({ messages: [{ role: "user", content: task }] });

        return result;
    }
}