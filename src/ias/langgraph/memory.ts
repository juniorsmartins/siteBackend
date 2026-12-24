import { MongoClient } from 'mongodb';
import { MongoDBSaver } from '@langchain/langgraph-checkpoint-mongodb';
import { getEnvironmentVariable } from './configs.ts';

export interface CheckpointerResources {
    client: MongoClient;
    checkpointer: MongoDBSaver;
}

let resources: Promise<CheckpointerResources> | null = null;

async function init(): Promise<CheckpointerResources> {
    const client = new MongoClient(getEnvironmentVariable("MONGODB_ATLAS_URI"));

    try {
        await client.connect();
        const checkpointer = new MongoDBSaver({ client });
        if (typeof checkpointer.setup === "function") {
            await checkpointer.setup();
        }
        return { client, checkpointer };
        
    } catch (error) {
        // ALTERADO: fecha a conexão se a inicialização falhar.
        await client.close();
        throw error;
    }
}

export function getCheckpointerResources(): Promise<CheckpointerResources> {
    // Em caso de falha, limpa o cache para permitir nova tentativa.
    resources ??= init().catch((error) => {
        resources = null;
        throw error;
    });
    return resources;
}

export async function buildCheckpointer(): Promise<MongoDBSaver> {
    return (await getCheckpointerResources()).checkpointer;
}

export async function closeCheckpointerClient(): Promise<void> {
    if (!resources) return;

    const pending = resources;
    resources = null;
    await (await pending).client.close();
}