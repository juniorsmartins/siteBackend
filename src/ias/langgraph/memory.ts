import { MongoClient } from 'mongodb';
import { MongoDBSaver } from '@langchain/langgraph-checkpoint-mongodb';
import { getEnvironmentVariable } from './configs.ts';

export interface CheckpointerResources {
    client: MongoClient;
    checkpointer: MongoDBSaver;
}

let cachedResources: CheckpointerResources | null = null;
let pendingInit: Promise<CheckpointerResources> | null = null;

export async function getCheckpointerResources(): Promise<CheckpointerResources> {
    // 1. Reutiliza a instância já inicializada no processo
    if (cachedResources) {
        return cachedResources;
    }

    // 2. Evita corridas (race conditions) se dois módulos pedirem o checkpointer em simultâneo
    if (!pendingInit) {
        pendingInit = (async () => {
            const uri = getEnvironmentVariable('MONGODB_ATLAS_URI');
            const client = new MongoClient(uri);

            // 3. Abre e valida a ligação explicitamente antes de configurar índices
            await client.connect();

            const checkpointer = new MongoDBSaver({ client });

            if (typeof checkpointer.setup === 'function') {
                await checkpointer.setup();
            }

            const resources = { client, checkpointer };
            cachedResources = resources;
            return resources;
        })().finally(() => {
            pendingInit = null;
        });
    }

    return pendingInit;
}

export async function buildCheckpointer(): Promise<MongoDBSaver> {
    const { checkpointer } = await getCheckpointerResources();
    return checkpointer;
}

export async function closeCheckpointerClient(): Promise<void> {
    if (!cachedResources) {
        return;
    }

    const { client } = cachedResources;
    cachedResources = null;
    await client.close();
}