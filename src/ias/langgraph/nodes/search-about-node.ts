import { kortexStateSchema } from "../agent-graph.ts";
import { aboutRepository } from "../../../repositories/about-repository.ts";
import { AppError } from "../../../errors/app-error.ts";
import { MESSAGES_ERROR } from "../../../errors/messages-error.ts";

// -------------------------------------------------------------------------------
// NÓ 2C: busca sobre informações da seção "about" (MongoDB)
// -------------------------------------------------------------------------------

export async function searchAboutNode(state: typeof kortexStateSchema.State) {

    const aboutInfo = await aboutRepository.findBySlug("kortex-news");
    if (!aboutInfo) {
        return {
            context: "Nenhuma informação institucional encontrada no banco de dados do Kortex News."
        }
    }

    return {
        context: aboutInfo
    }
}
