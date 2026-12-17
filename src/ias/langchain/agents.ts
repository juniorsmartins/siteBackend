import { createAgent } from "langchain";
import { createDeepAgent } from "deepagents";
import { SYSTEM_PROMPT } from "./prompts.ts";
import { toolFetchTextFromUrl } from "./tools.ts";
import { modelChatOpenRouter } from "./models.ts";
import { checkpointer } from "./memories.ts";

async function main() {
    const agent = createAgent({
        model: modelChatOpenRouter,
        tools: [toolFetchTextFromUrl],
        systemPrompt: SYSTEM_PROMPT,
        checkpointer,
    });

    const deepAgent = createDeepAgent({
        model: modelChatOpenRouter,
        tools: [toolFetchTextFromUrl],
        systemPrompt: SYSTEM_PROMPT,
        checkpointer,
    });

    const content = `O Projeto Gutenberg disponibiliza uma cópia em texto simples (plain text) da obra *The Great Gatsby*, de 
    F. Scott Fitzgerald. URL: https://www.gutenberg.org/files/64317/64317-0.txt

    Responda ao que for possível:

    1) Quantas linhas no arquivo completo do Projeto Gutenberg contêm a subcadeia de caracteres \"Gatsby\" (conte as linhas, 
    não as ocorrências dentro de uma mesma linha; cada linha termina com uma quebra de linha).
    2) O número da primeira linha (contagem iniciando em 1) no arquivo que contém o termo \"Daisy\".
    3) Uma sinopse neutra composta por duas frases.

    Esforce-se ao máximo nos itens (1) e (2). Se, em algum momento, você perceber que não é possível **verificar** uma 
    resposta exata com as ferramentas e o raciocínio de que dispõe, não invente números: utilize \`null\` para esse campo e 
    explique a limitação no campo \`how_you_computed_counts\`. Caso encontre algum erro, por favor, relate qual foi o erro e 
    qual foi a mensagem de erro apresentada.`;

    console.log("Running createAgent...");
    const agentResult = await agent.invoke(
        { messages: [{ role: "user", content }] },
        { configurable: { thread_id: "great-gatsby-lc" } },
    );
    console.log("Running createDeepAgent...");
    const deepAgentResult = await deepAgent.invoke(
        { messages: [{ role: "user", content }] },
        { configurable: { thread_id: "great-gatsby-da" } },
    );

    const agentMessages = agentResult.messages;
    const deepMessages = deepAgentResult.messages;
    console.log("\n\n\ncreateAgent:");
    console.log(agentMessages[agentMessages.length - 1]!.contentBlocks);
    console.log("\n\n\ncreateDeepAgent:");
    console.log(deepMessages[deepMessages.length - 1]!.contentBlocks);
}

main().catch((err) => {
    console.error(err);
    process.exitCode = 1;
});