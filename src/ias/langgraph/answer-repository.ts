import { AnswerModel, type AnswerSchemaType } from "./answer-schema.ts";

export interface IAnswerRepository {

    create(answer: AnswerSchemaType): Promise<AnswerSchemaType>;
    findByConversationId(conversationId: string): Promise<AnswerSchemaType[]>;
}

export const AnswerRepository = {

    // ---------------------------------------------------------------------
    // CRUD
    // ---------------------------------------------------------------------

    async create(answer: AnswerSchemaType): Promise<AnswerSchemaType> {
        const createdAnswer = await AnswerModel.create(answer);
        return createdAnswer.toObject() as AnswerSchemaType;
    },

    async findByConversationId(conversationId: string): Promise<AnswerSchemaType[]> {
        const answers = await AnswerModel.find({ conversationId }).sort({ createdAt: 1 });
        return answers.map(answer => answer.toObject() as AnswerSchemaType);
    }
}