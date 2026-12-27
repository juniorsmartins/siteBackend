import { type JournalisticBriefing } from "../validations/writer-validation.ts";

export interface IWriterService {
    writer(briefing: JournalisticBriefing): Promise<JournalisticBriefing>;
}

export class WriterService implements IWriterService {

    public async writer(briefing: JournalisticBriefing): Promise<JournalisticBriefing> {

        return briefing;
    }
}