export interface IAgentWriterService {
    writer(): Promise<string>;
}

export class AgentWriterService implements IAgentWriterService {

    public async writer(): Promise<string> {

        return "ok";
    }
}