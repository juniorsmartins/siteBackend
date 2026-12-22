import { AnswerModel, type AnswerSchemaType, type AnswerInputData, type AnswerOutputData } from "./answer-schema.ts";

export interface IFindHistoryOptions {
    limit?: number;
    maxTimeMs?: number;
}

export interface IAnswerRepository {

    create(answer: AnswerInputData): Promise<AnswerOutputData>;
    findByThreadId(threadId: string): Promise<AnswerOutputData[]>;
}

export const answerRepository = {

    // ---------------------------------------------------------------------
    // CRUD
    // ---------------------------------------------------------------------

    async create(answer: AnswerInputData): Promise<AnswerOutputData> {
        const createdAnswer = await AnswerModel.create(answer);
        return createdAnswer.toObject() as AnswerOutputData;
    },

    async findByThreadId(threadId: string, options: IFindHistoryOptions = {}): Promise<AnswerOutputData[]> {
        const { limit = 6, maxTimeMs = 3_000 } = options;

        // 1. Monta a query filtrando por thread_id e ordenando cronologicamente
        let query = AnswerModel.find({ thread_id: threadId })
            .sort({ createdAt: -1 })
            .maxTimeMS(maxTimeMs); // pede ao MongoDB para abortar se passar do limite

        // 2. Opcional: limita quantidade de registros quando usado para hidratação
        if (typeof limit === "number" && limit > 0) {
            query = query.limit(limit);
        }

        const answers = await query.lean<AnswerOutputData[]>();
        return answers.reverse();
    }
}