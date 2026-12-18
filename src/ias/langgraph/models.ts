import { initChatModel } from 'langchain';
import { ChatGoogle } from "@langchain/google/node";

const googleApiKey = process.env.GOOGLE_API_KEY ?? "";

const model1 = await initChatModel("google:gemini-4-hydrogen", {
  provider: 'google',
  apiKey: googleApiKey
});

const model2 = new ChatGoogle({
  model: "gemini-4-hydrogen",
  apiKey: googleApiKey
});
