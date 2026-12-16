import { createAgent, tool } from "langchain";
import { ChatOpenRouter } from "@langchain/openrouter";
import * as z from "zod";

const getWeather = tool(
  (input) => `Faz sempre sol em ${input.city}!`,
  {
    name: "get_weather",
    description: "Obtenha a previsão do tempo para uma determinada cidade",
    schema: z.object({
      city: z.string().describe("A cidade para obter a previsão do tempo"),
    }),
  }
);

const model = new ChatOpenRouter("nvidia/nemotron-3.5-lightning:free");

const agent = createAgent({
  model,
  tools: [getWeather],
});

console.log(
  await agent.invoke({
    messages: [{ role: "user", content: "Como está o tempo em Cuiabá-MT?" }],
  })
);