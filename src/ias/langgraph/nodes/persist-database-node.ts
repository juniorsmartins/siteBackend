import { kortexStateSchema } from "../kortex-graph.ts";
import { type AnswerInputData } from "../answer-schema.ts";
import { AnswerRepository } from "../answer-repository.ts";

// -------------------------------------------------------------------------------
// NÓ 4: persistência da resposta no MongoDB vinculada ao UUID da conversa
// -------------------------------------------------------------------------------

export async function persistDatabaseNode(state: typeof kortexStateSchema.State) {

    // 1. Garante um valor concreto ("db" | "web"), eliminando o `undefined` para o TypeScript
    const route: "db" | "web" | "direct" = state.route ?? "direct";

    const payload: AnswerInputData = {
        thread_id: state.threadId,
        question: state.question,
        route,
        context: state.context,
        answer: state.answer
    };

    await AnswerRepository.create(payload);

    return {};
}