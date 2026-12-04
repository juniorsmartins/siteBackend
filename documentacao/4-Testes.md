# TESTES

**vitest**: biblioteca para testes unitários - https://vitest.dev/guide/.

**supertest**: biblioteca pra simular requisições HTTP e validar códigos status, cabeçalhos e respostas JSON.

**mongodb-memory-server**: utilitário para testes de integração com MongoDB/Mongoose. Executa um servidor MongoDB na memória RAM da máquina de testes.

**Playwright**: O Playwright Test é um framework de testes de ponta a ponta para aplicações web modernas. Permite a automação web para testes, criação de scripts e agentes de IA. E pode ser usado para navegar e fazer tarefas em sites (ex: preencher formulários, encontrar informações e etc). 


## Testes unitários e de integração

```bash
#instalar biblioteca de testes unitários
npm instal -D vitest

# instalar biblioteca de testes de integração e tipagem
npm install -D supertest
npm install -D @types/supertest

# instalar banco em memória para testar MongoDB/Mongoose e adiciona aprovação no script
npm install -D mongodb-memory-server
npm approve-scripts mongodb-memory-server

# levanta o banco de dados
mongodb-in-memory.ts

# gera dados para teste
factories.ts

# testes
news-integration.test.ts

```

### Comandos úteis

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


## Referências

1. [Playwright](https://playwright.dev/docs/intro)
2. []()
3. []()
4. []()
