import mongoose from 'mongoose';
import { AGENT_ROUTES } from './constants.ts';

// 1. Schema do MongoDB para persistir as respostas geradas pelo agente
const answerSchema = new mongoose.Schema(
  {
    // UUID da conversa
    thread_id: { type: String, required: true, index: true },

    // UUID do cliente (opcional)
    customer_id: { type: String, default: null, index: true },

    question: { type: String, required: true },
    route: { type: String, enum: AGENT_ROUTES, required: true },
    context: { type: String, default: "" },
    answer: { type: String, required: true },
  },
  { timestamps: true }
);

// Índice composto para buscar o histórico de uma conversa específica em ordem cronológica
answerSchema.index({ thread_id: 1, createdAt: -1 });

// Índice composto para listar conversas de um usuário logado
answerSchema.index({ customer_id: 1, createdAt: -1 });

export type AnswerSchemaType = mongoose.InferSchemaType<typeof answerSchema>;
export type AnswerInputData = Omit<AnswerSchemaType, "createdAt" | "updatedAt">;
export type AnswerOutputData = Omit<AnswerSchemaType, "createdAt" | "updatedAt">;

const AnswerModel = mongoose.model('Answers', answerSchema);
export { AnswerModel };