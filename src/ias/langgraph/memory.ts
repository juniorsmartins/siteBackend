import { MongoClient } from 'mongodb';
import { MongoDBSaver, MongoDBStore } from '@langchain/langgraph-checkpoint-mongodb';
import { getEnvironmentVariable } from '../configs/configs.ts';

export interface MemoryResources {
    client: MongoClient;
    checkpointer: MongoDBSaver;
    store: MongoDBStore;
}

let resourcesPromise: Promise<MemoryResources> | null = null;

async function initMemory(): Promise<MemoryResources> {
    
    const client = new MongoClient(getEnvironmentVariable("MONGODB_ATLAS_URI"));

    try {
        await client.connect();

        const checkpointer = new MongoDBSaver(
            { client, dbName: "langgraph-memory" }
        );
        if (typeof checkpointer.setup === "function") {
            await checkpointer.setup();
        }

        const store = new MongoDBStore(
            { client, dbName: "langgraph-memory" }
        );
        if (typeof store.start === "function") {
            await store.start();
        }

        return { client, checkpointer, store };
        
    } catch (error) {
        // ALTERADO: fecha a conexão se a inicialização falhar.
        await client.close();
        throw error;
    }
}

export function getMemoryResources(): Promise<MemoryResources> {
    resourcesPromise ??= initMemory().catch((error) => {
        resourcesPromise = null;
        throw error;
    });
    return resourcesPromise;
}

export async function buildCheckpointer(): Promise<MongoDBSaver> {
    return (await getMemoryResources()).checkpointer;
}

export async function buildStore(): Promise<MongoDBStore> {
    return (await getMemoryResources()).store;
}

export async function closeCheckpointerClient(): Promise<void> {
    if (!resourcesPromise) return;

    const pending = resourcesPromise;
    resourcesPromise = null;
    await (await pending).client.close();
}
