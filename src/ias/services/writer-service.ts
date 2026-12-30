import { type JournalisticBriefingType, type WriterOutputType } from "../validations/writer-validation.ts";
import { writerOrchestrator } from "../orchestrators/writer-orchestrator.ts";
import { AppError } from "../../errors/app-error.ts";

export interface IWriterService {
    writer(briefing: JournalisticBriefingType, threadId?: string, userId?: string): Promise<WriterOutputType>;
}

export class WriterService implements IWriterService {

    public async writer(briefing: JournalisticBriefingType, threadId?: string, userId?: string): Promise<WriterOutputType> {

        const thread_id = threadId?.trim() || crypto.randomUUID();
        const user_id = userId?.trim() || "anonymous";

        const { article, sources } =  await writerOrchestrator.invoke(
            {
                userId: user_id,
                threadId: thread_id,
                briefing
            },
            {
                runName: "kortex-news",
                configurable: { thread_id, user_id }
            }
        );

        if (!article) {
            throw new AppError("Service - O agente não gerou o texto.", 500);
        }

        return {
            userId: user_id,
            threadId: thread_id,
            answer: `${article.title}\n\n${article.subtitle}\n\n${article.body}`,
            editorNotes: article.editorNotes,
            sources: sources.map(({ title, url }) => ({ title, url }))
        }
    }
}