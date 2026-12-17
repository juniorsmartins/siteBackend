import { ChatOpenRouter } from "@langchain/openrouter";

export const modelChatOpenRouter = new ChatOpenRouter("nvidia/nemotron-3.5-super-vl:free", {
  temperature: 0.1,
  verbose: false
});
