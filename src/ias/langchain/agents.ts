import { createDeepAgent } from "deepagents";
import { createAgent } from "langchain";
import { SYSTEM_PROMPT } from "./prompts.ts";
import { toolFetchTextFromUrl } from "./tools.ts";
import { modelChatOpenRouter, modelChatGoogleGenAi, modelChatGoogle } from "./models.ts";
import { checkpointer } from "./memories.ts";

export const deepAgentOpenRouter = createDeepAgent({
    model: modelChatOpenRouter,
    tools: [toolFetchTextFromUrl],
    systemPrompt: SYSTEM_PROMPT,
    checkpointer,
});

export const deepAgentGoogleGenAi = createDeepAgent({
    model: modelChatGoogleGenAi,
    tools: [toolFetchTextFromUrl],
    systemPrompt: SYSTEM_PROMPT,
    checkpointer,
});

export const agentChatGoogle = createDeepAgent({
    model: modelChatGoogle,
    tools: [toolFetchTextFromUrl],
    systemPrompt: SYSTEM_PROMPT,
    checkpointer,
});

export const agentGoogleGenAi = createAgent({
    model: "google:gemini-3.5-flash-lite",
    tools: [toolFetchTextFromUrl],
    systemPrompt: SYSTEM_PROMPT,
    checkpointer,
});

