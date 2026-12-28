import { ChatGoogle } from "@langchain/google/node";
import { getEnvironmentVariable } from "../configs/configs.ts";

export const writerLLM = new ChatGoogle(
    {
        "model": getEnvironmentVariable("GENERAL_AGENT_MODEL_2"), 
        "apiKey": getEnvironmentVariable("GOOGLE_API_KEY"),
        "maxRetries": 2,
        "temperature": 0.1,
        "store": true
    }
);
