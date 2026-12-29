import { ChatGoogle } from "@langchain/google/node";
import { getEnvironmentVariable } from "../configs/configs.ts";

export const writerLLM = new ChatGoogle(
    {
        "model": getEnvironmentVariable("GOOGLE_LLM_FREE"), 
        "apiKey": getEnvironmentVariable("GOOGLE_API_KEY"),
        "maxRetries": 3,
        "temperature": 0.1,
        "store": true
    }
);
