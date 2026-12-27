import { stateSchema } from "../orchestrator-graph.ts";
import { aboutRepository } from "../../../repositories/about-repository.ts";
import { MESSAGES_ERROR } from "../../../errors/messages-error.ts";

// -------------------------------------------------------------------------------
// NÓ 2C: busca sobre informações da seção "about" (MongoDB)
// -------------------------------------------------------------------------------

const show = (value: unknown) => value || "Não informado";

export async function searchAboutNode(state: typeof stateSchema.State): Promise<{ context: string }> {

    try {
        const about = await aboutRepository.findBySlug("kortex-news");
        if (!about) {
            return {
                context: MESSAGES_ERROR.IA.NODES.ABOUT_NOT_FOUND
            }
        }

        const { marketing, policy, contact, location, team, history, business_hours } = about;

        const historyText = history?.map((item) => `- ${item.year}: ${item.event}`).join("\n");

        const teamText = team?.map((member) => `- ${member.name} (${member.job_title})`).join("\n");

        // Serializa o documento para `string` (compatível com `context: z.string()` do stateSchema)
        const context = [
            `Portal: ${show(marketing?.name)} (${show(marketing?.url)})`,
            `Slogan: ${show(marketing?.slogan)}`,
            `Missão: ${show(marketing?.mission)}`,
            "\nPolíticas Institucionais:",
            `- Editorial: ${show(policy?.editorial)}`,
            `- Correções: ${show(policy?.corrections)}`,
            `- Privacidade: ${show(policy?.privacy)}`,
            `\nHistória:\n${show(historyText)}`,
            `\nEquipe:\n${show(teamText)}`,
            "\nContato:",
            `- E-mail: ${show(contact?.email)}`,
            `- WhatsApp: ${show(contact?.whatsapp)}`,
            "\nLocalização e Horário:",
            `- Endereço: ${show(location?.address)}, ${show(location?.city)} - ${show(location?.state)} (CEP: ${show(location?.zip_code)})`,
            `- Horário de funcionamento: ${show(business_hours)}`,
        ].join("\n");

        return { context }

    } catch (error) {
        console.error("[searchAboutNode]", error);
        return { context: MESSAGES_ERROR.IA.NODES.ABOUT_UNAVAILABLE };
    }    
}