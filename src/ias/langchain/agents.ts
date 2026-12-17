import { createDeepAgent } from "deepagents";
import { SYSTEM_PROMPT } from "./prompts.ts";
import { toolFetchTextFromUrl } from "./tools.ts";
import { modelChatOpenRouter } from "./models.ts";
import { checkpointer } from "./memories.ts";


export const deepAgent = createDeepAgent({
    model: modelChatOpenRouter,
    tools: [toolFetchTextFromUrl],
    systemPrompt: SYSTEM_PROMPT,
    checkpointer,
});



