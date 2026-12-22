import { kortexStateSchema } from "../agent-graph.ts";
import { type AnswerInputData } from "../answer-schema.ts";
import { answerRepository } from "../answer-repository.ts";
import { type AgentRoute } from "../constants.ts";

// -------------------------------------------------------------------------------
// NÓ 4: persistência da resposta no MongoDB vinculada ao UUID da conversa
// -------------------------------------------------------------------------------

export async function persistDatabaseNode(state: typeof kortexStateSchema.State) {

    // Garante um valor concreto 
    const route: AgentRoute = state.route ?? "direct";

    const payload: AnswerInputData = {
        thread_id: state.threadId,
        question: state.question,
        route,
        context: state.context,
        answer: state.answer
    };

    await answerRepository.create(payload);

    return {};
}