# MCPs (Model Context Protocol)

**MCP**: é um protocolo para conectar LLMs a arquivos, bancos de dados, APIs e automações, entre outros. Pluga a IA em ferramentas e dados.

  - MCP Playwright: integração do framework Playwright para automação e testes web, permitindo que agentes de IA naveguem, preencham formulários e interajam com sites.

  - MCP Context7: ferramenta que fornece documentação e exemplos de código atualizados e específicos por versão diretamente aos agentes de codificação.

  - [MCP Paper](https://paper.design/): a função é permitir que agentes de IA leiam e escrevam diretamente em arquivos de design no Paper. Paper é uma ferramenta de design com canvas HTML/CSS, e o "Paper MCP" é um servidor local exposto por seu aplicativo desktop, permitindo que agentes de codificação como Claude Code, Cursor e Codex se conectem através do protocolo MCP. O núcleo é permitir que agentes de IA operem designs diretamente: Leitura: o agente pode capturar telas de design, exportar JSX, ler estruturas HTML/CSS; Escrita: o agente pode escrever código HTML de volta no canvas, gerar layouts e modificar conteúdo; 


## Instalação de MCPs

1. Instalação do Playwright

```bash
# O comando abaixo inicializa um novo projeto ou adiciona o Playwright a um projeto existente. (também pode ser instalado por extensão)
npm init playwright@latest

# Executa os testes
npx playwright test

# Executa os testes com interface do usuário
npx playwright test --ui

# Atualize o Playwright e baixe os novos binários do navegador e dependências
npm install -D @playwright/test@latest
npx playwright install --with-deps

# Verificar versão
npx playwright --version
```

2. Abra o arquivo mcp_config.json. Use o atalho "Ctrl + Shift + p", busque por "Manage MCP Servers" e depois clique em "View raw config". Isso abrirá o "mcp_config.json".

3. Adicione o MCP (ex: Playwright e Context7) no mcp_config.json
```bash
{
    "mcpServers": {
        "playwright": {
            "command": "npx",
            "args": [
                "-y",
                "@playwright/mcp@latest"
            ]
        },
        "context7": {
            "type": "http",
            "url": "https://mcp.context7.com/mcp",
            "headers": {
                "CONTEXT7_API_KEY": "coloque_aqui_tua_api_key_da_context7"
            }
        }
    }
}
```

4. Volte à tela Manage MCP Servers e clique em Refresh. Se o Playwright não aparecer, feche o Antigravity por completo e abra de novo. Importante: abra nova conversa no chat (a conversa antiga não consegue ver o MCP criado posteriormente).

5. Adicione webServer no arquivo playwright.config.ts. Precisa para os testes rodarem no CI/CD do GitHub/workflows.

```bash
webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  }
```


## Referências

1. [Awesome MCP Servers - coleção](https://mcpservers.org/pt-BR/);
2. [Repositório Punkpeye - coleção de MCPs](https://github.com/punkpeye/awesome-mcp-servers);
2. [Introdução ao Protocolo de Contexto do Modelo - MCP](https://www.anthropic.com/news/model-context-protocol);
3. [Construa um servidor MCP](https://modelcontextprotocol.io/docs/2026-07-28/develop/build-server);
4. [MCP Playwright](https://playwright.dev/docs/intro);
5. [MCP Context7](https://context7.com/);
6. [MCP Langchain](https://docs.langchain.com/use-these-docs);
2. [npm - Filesystem MCP Server](https://www.npmjs.com/package/@modelcontextprotocol/server-filesystem);
3. [Langchain - Conecte-se aos servidores MCP](https://docs.langchain.com/langsmith/javascript/managed-agents-mcp-connectors);
4. []();
5. []();
6. [](); 
7. []();
8. []();
9. []();
10. []();
