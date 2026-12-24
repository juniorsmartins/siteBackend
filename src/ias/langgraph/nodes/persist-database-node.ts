import { stateSchema } from "../graphs.ts";
import { type AnswerInputData } from "../answer-schema.ts";
import { answerRepository } from "../answer-repository.ts";
import { type AgentRoute } from "../constants.ts";

// -------------------------------------------------------------------------------
// NÓ 4: persistência da resposta no MongoDB vinculada ao UUID da conversa
// -------------------------------------------------------------------------------

export async function persistDatabaseNode(state: typeof stateSchema.State) {

    // Garante um valor concreto 
    // const route: AgentRoute = state.route ?? "direct";

    // const payload: AnswerInputData = {
    //     thread_id: state.threadId,
    //     route,
    //     question: state.question,
    //     answer: state.answer
    // };

    // await answerRepository.create(payload);

    return {};
}