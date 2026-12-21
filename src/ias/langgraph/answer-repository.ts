import { AnswerModel, type AnswerSchemaType, type AnswerInputData } from "./answer-schema.ts";

export interface IAnswerRepository {

    create(answer: AnswerInputData): Promise<AnswerSchemaType>;
    findByThreadId(threadId: string): Promise<AnswerSchemaType[]>;
}

export const AnswerRepository = {

    // ---------------------------------------------------------------------
    // CRUD
    // ---------------------------------------------------------------------

    async create(answer: AnswerInputData): Promise<AnswerSchemaType> {
        const createdAnswer = await AnswerModel.create(answer);
        return createdAnswer.toObject() as AnswerSchemaType;
    },

    async findByThreadId(threadId: string): Promise<AnswerSchemaType[]> {
        const answers = await AnswerModel.find({ thread_id: threadId }).sort({ createdAt: 1 });
        return answers.map(answer => answer.toObject() as AnswerSchemaType);
    }
}