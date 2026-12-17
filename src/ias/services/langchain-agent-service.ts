export interface ILangchainDeepAgentService {
    agentAction(task: string): Promise<string>;
}

export class LangchainDeepAgentService implements ILangchainDeepAgentService {

    public async agentAction(task: string): Promise<string> {

        return task;
    }
}