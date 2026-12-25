import { MEMORY_KEYS } from "./constants.ts";
import { buildStore } from "./memory.ts";
import { z } from "zod";

export const memoriesSchema = z.array(
    z.object({
        key: z.enum(MEMORY_KEYS),

        value: z.string()
            .trim()
            .min(1)
            .max(200)
    })
);

function namespaceFor(userId?: string): string[] | null {
    if (!userId || userId === "anonymous") {
        return null;
    }

    return ["customers", userId.replaceAll("%", "%25").replaceAll(".", "%2E")];
}

export async function saveCustomerMemory(userId: string | undefined, memories: z.infer<typeof memoriesSchema>): Promise<void> {
    const namespace = namespaceFor(userId);
    if (!namespace || !memories.length) return;

    try {
        const store = await buildStore();
        // A mesma chave é sobrescrita, então a informação fica atualizada.
        await Promise.all(memories.map(({ key, value }) => store.put(namespace, key, { text: value })));
        
    } catch (error) {
        console.error("[saveCustomerMemory]", error);
    }
}

export async function loadCustomerMemory(userId?: string): Promise<string> {
    const namespace = namespaceFor(userId);
    if (!namespace) return "";

    try {
        const store = await buildStore();
        const items = await store.search(namespace, { limit: 10 });
        return items.map((item) => `- ${item.key}: ${item.value.text}`).join("\n");

    } catch (error) {
        console.error("[loadCustomerMemory]", error); // a resposta segue sem memória
        return "";
    }
}