import { type JournalisticBriefing } from "../validations/writer-validation.ts";

export interface IAgentWriterService {
    writer(briefing: JournalisticBriefing): Promise<JournalisticBriefing>;
}

export class AgentWriterService implements IAgentWriterService {

    public async writer(briefing: JournalisticBriefing): Promise<JournalisticBriefing> {

        return briefing;
    }
}