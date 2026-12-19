import mongoose from 'mongoose';

// 1. Schema do MongoDB para persistir as respostas geradas pelo agente
const answerSchema = new mongoose.Schema(
  {
    // UUID da conversa
    conversationId: { type: String, required: true, index: true },

    question: { type: String, required: true },
    route: { type: String, enum: ["db", "web"], required: true },
    context: { type: String, default: "" },
    answer: { type: String, required: true },

    // Metadados opcionais para auditoria/observabilidade
    model: { type: String, required: true },
  },
  { timestamps: true }
);

// Índice composto para buscar o histórico de uma conversa em ordem cronológica
answerSchema.index({ conversationId: 1, createdAt: 1 });

export type AnswerSchemaType = mongoose.InferSchemaType<typeof answerSchema>;

const AnswerModel = mongoose.model('Answer', answerSchema);
export { AnswerModel };