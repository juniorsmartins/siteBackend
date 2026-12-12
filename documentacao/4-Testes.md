# TESTES

**vitest**: biblioteca para testes unitários.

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

# exemplo de testes
news-integration.test.ts

```

### Playwright


## Referências

1. [Vitest](https://vitest.dev/guide/)
2. [Playwright](https://playwright.dev/docs/intro)
3. []()
4. []()
5. []()
