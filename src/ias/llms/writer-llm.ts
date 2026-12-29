import { type BaseChatModel } from "@langchain/core/language_models/chat_models";
import { getEnvironmentVariable } from "../configs/configs.ts";
import { ChatGoogle } from "@langchain/google/node";

export const writerLLM: BaseChatModel = new ChatGoogle(
    {
        "model": getEnvironmentVariable("GOOGLE_LLM_FREE"), 
        "apiKey": getEnvironmentVariable("GOOGLE_API_KEY"),
        "maxRetries": 3,
        "temperature": 0.1
    }
);
