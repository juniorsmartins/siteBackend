import { buildStore } from "./memory.ts";
import { z } from "zod";

export const memoriesSchema = z.object(
    {
        name: z.string()
            .trim()
            .min(1)
            .max(120)
            .optional()
            .describe("O nome do usuário"),
        
        age: z.number()
            .int()
            .min(0)
            .max(150)
            .optional()
            .describe("A idade do usuário"),
        
        profession: z.string()
            .trim()
            .min(1)
            .max(100)
            .optional()
            .describe("A profissão do usuário"),

        favoriteSection: z.array(z.string().trim().min(1).max(100))
            .max(10)
            .optional()
            .describe("As editorias de notícias favoritas do usuário"),

        favoriteTopics: z.array(z.string().trim().min(1).max(100))
            .max(10)
            .optional()
            .describe("Os tópicos favoritos do usuário"),

        hobbies: z.array(z.string().trim().min(1).max(100))
            .max(10)
            .optional()
            .describe("Os hobbies do usuário")
    }
);

export type CustomerMemories = z.infer<typeof memoriesSchema>;

function namespaceFor(userId?: string): string[] | null {
    if (!userId || userId === "anonymous") {
        return null;
    }

    return ["customers", userId.replaceAll("%", "%25").replaceAll(".", "%2E")];
}

export async function saveCustomerMemory(userId: string | undefined, memories: CustomerMemories): Promise<void> {
    const namespace = namespaceFor(userId);
    if (!namespace) return;

    const entries = Object.entries(memories).filter(
        ([, value]) => value !== undefined && !(Array.isArray(value) && !value.length)
    );
    if (!entries.length) return;

    try {
        const store = await buildStore();

        await Promise.all(entries.map(async ([key, value]) => {
            let next: unknown = value;

            if (Array.isArray(value)) {
                const saved = (await store.get(namespace, key))?.value.value ?? [];
                next = [...new Set([...saved, ...value])].slice(-10);
            }
            await store.put(namespace, key, { value: next });
        }));
        
    } catch (error) {
        console.error("[saveCustomerMemory]", error);
    }
}

export async function loadCustomerMemory(userId?: string): Promise<string> {
    const namespace = namespaceFor(userId);
    if (!namespace) return "";

    try {
        const store = await buildStore();
        const items = await store.search(namespace, { limit: 20 });

        return items
            .map(({ key, value }) => `- ${key}: ${[value.value].flat().join(", ")}`)
            .join("\n");

    } catch (error) {
        console.error("[loadCustomerMemory]", error);
        return "";
    }
}