import { stateSchema } from "../graphs.ts";
import { aboutRepository } from "../../../repositories/about-repository.ts";
import { MESSAGES_ERROR } from "../../../errors/messages-error.ts";

// -------------------------------------------------------------------------------
// NÓ 2C: busca sobre informações da seção "about" (MongoDB)
// -------------------------------------------------------------------------------

export async function searchAboutNode(state: typeof stateSchema.State): Promise<{ context: string }> {

    try {
        const aboutInfo = await aboutRepository.findBySlug("kortex-news");
        if (!aboutInfo) {
            return {
                context: MESSAGES_ERROR.IA.NODES.ABOUT_NOT_FOUND
            }
        }

        const { marketing, policy, contact, location, team, history, business_hours } = aboutInfo;

        // Converte arrays de subdocumentos em listas legíveis (economiza tokens vs JSON bruto)
        const historyText = history?.length
            ? history.map((item) => `- ${item.year}: ${item.event}`).join("\n")
            : "Não informado.";

        const teamText = team?.length
            ? team.map((member) => `- ${member.name} (${member.job_title})`).join("\n")
            : "Não informado.";

        // Serializa o documento para `string` (compatível com `context: z.string()` do stateSchema)
        const formattedContext = `
            Portal: ${marketing?.name ?? "Não informado"} (${marketing?.url ?? "Não informado"})
            Slogan: ${marketing?.slogan ?? "Não informado"}
            Missão: ${marketing?.mission ?? "Não informado"}

            Políticas Institucionais:
            - Editorial: ${policy?.editorial ?? "Não informado"}
            - Correções: ${policy?.corrections ?? "Não informado"}
            - Privacidade: ${policy?.privacy ?? "Não informado"}

            História:
            ${historyText}

            Equipe:
            ${teamText}

            Contato:
            - E-mail: ${contact?.email ?? "Não informado"}
            - WhatsApp: ${contact?.whatsapp ?? "Não informado"}

            Localização e Horário:
            - Endereço: ${location?.address ?? "Não informado"}, ${location?.city ?? "Não informado"} - ${location?.state ?? "Não informado"} (CEP: ${location?.zip_code ?? "Não informado"})
            - Horário de funcionamento: ${business_hours ?? "Não informado"}
        `.trim();

        return {
            context: formattedContext
        }

    } catch (error) {
        return {
            context: MESSAGES_ERROR.IA.NODES.ABOUT_UNAVAILABLE
        };
    }    
}