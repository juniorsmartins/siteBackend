import { HumanMessage } from "langchain";
import { writerOrchestrator } from "../orchestrators/writer-orchestrator.ts";
import { type JournalisticBriefing, type WriterOutput } from "../validations/writer-validation.ts";

export interface IWriterService {
    writer(briefing: JournalisticBriefing, threadId?: string, userId?: string): Promise<WriterOutput>;
}

export class WriterService implements IWriterService {

    public async writer(briefing: JournalisticBriefing, threadId?: string, userId?: string): Promise<WriterOutput> {

        const thread_id = threadId?.trim() || crypto.randomUUID();
        const user_id = userId?.trim() || "anonymous";
        const result =  await writerOrchestrator.invoke(
            {
                userId: user_id,
                threadId: thread_id,
                briefing,
                messages: [new HumanMessage(JSON.stringify(briefing))]
            },
            {
                runName: "kortex-news",
                configurable: { thread_id, user_id }
            }
        );

        return {
            userId: user_id,
            threadId: thread_id,
            answer: result.messages.at(-1)?.text || ""
        }
    }
}