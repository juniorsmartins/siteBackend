import { MongoClient } from 'mongodb';
import { MongoDBSaver } from '@langchain/langgraph-checkpoint-mongodb';
import { getEnvironmentVariable } from './configs.ts';

export async function buildCheckpointer(): Promise<MongoDBSaver> {

    const MONGODB_ATLAS_URI = getEnvironmentVariable('MONGODB_ATLAS_URI');

    const client = new MongoClient(MONGODB_ATLAS_URI); 
    const checkpointer = new MongoDBSaver({ client }); 

    if (typeof checkpointer.setup === 'function') { // Garante índices do checkpointer uma única vez na inicialização
        await checkpointer.setup(); // Configura o ponto de verificação no MongoDB
    }

    return checkpointer;
}