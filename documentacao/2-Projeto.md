# PROJETO

**Descrição**: projeto de backend para site de notícias.


## NODE E EXPRESS

- **Node Package Manager (NPM)**: é o gerenciador do Node.js. É usado para instalar bibliotecas externas, gerenciar dependências, criar e rodar scripts e organizar projetos Node.js.

- **node_modules**: é o nome da pasta onde ficam armazenadas todas as bibliotecas e dependências instaladas pelo NPM. É criada após o "npm install" e contém todo o código das bibliotecas e pode ter subpastas internas (dependências das dependências). Essa pasta não deve ser enviada para o repositório remoto (avisar no gitignore).

- **Express.js**: é um framework minimalista e flexível para Node.js, que serve para criar servidores web, APIs e gerenciar rotas e requisições HTTP de forma rápida e organizada.


### Bibliotecas

- **Tensorflow.js**: é uma biblioteca JavaScript para treinamento e implantação de modelos de aprendizado de máquina no navegador da Web e no Node.js.

- **Zod**: biblioteca de validação. Pode definir esquemas para validar dados. Funciona em Node.js.

- **Mongoose**: biblioteca de ODM (Object Data Modeling) para interagir com o MongoDB.

- **CORS (Cross-Origin Resource Sharing)**: biblioteca para liberar ou restringir a comunicação entre origens diferentes. Por padrão, navegadores bloqueiam requisições HTTP feitas por um front-end (ex: localhost:5173 ou meusite.com) para um back-end hospedado em um domínio ou porta diferente (ex: localhost:3000 ou api.meusite.com).

- **Multer**: é um middleware para Node.js / Express projetado especificamente para lidar com o upload de arquivos recebidos em requisições HTTP no formato multipart/form-data. Por padrão, o Express (mesmo com express.json() ou express.urlencoded()) não consegue processar arquivos binários enviados por formulários web ou requisições de upload (como imagens, PDFs, áudios ou planilhas). O Multer intercepta essa requisição, extrai os arquivos e os disponibiliza diretamente no objeto req (req.file ou req.files), além de popular os campos de texto normais em req.body.

### Criar Projeto

```bash
# cria projeto Node (npm init -y / para criar sem fazer perguntas interativas)
npm init 

# instala Express.js para rotas e requisições
npm install express
npm install express@5.3.0

# instala tipagem do express 
npm install -D @types/express 
npm install -D @types/express@5.0.6

# instala o typescript como dependência dev (-D)
npm install -D typescript
npm install -D typescript@6.0.3 

# instala tipagem do node
npm install -D @types/node
npm install -D @types/node@22 

# instala o Zod para Schema Validation
npm install zod
npm install zod@4.6.7

# instala o Mongoose para camada de conexão com banco de dados MongoDB
npm install mongoose 

# instala Cors (Cross-Origin Resource Sharing). Funcionalidade de segurança que permite que uma página web acesse recursos de outra origem. Libera ou restringe comunicação HTTP entre Servidor A (Frontend) e Servidor B (Backend) - cross-origin.
npm install cors
npm install cors@2.8.6

# instala tipagem do Cors
npm install -D @types/cors
npm install -D @types/cors@2.8.19
npm install --save-dev @types/cors

# instala biblioteca para upload de arquivos (não use versões abaixo de 2.5.0 - bugs críticos)
npm install multer
npm install multer@2.5.0

# tipagem do Multer
npm install -D @types/multer

# Cria arquivo tsconfig.json para configurar Typescript no projeto
npx tsc --init

# instala uma biblioteca usada para criptografar senhas (gerar hashes seguros) antes de salvá-las no banco de dados e para comparar a senha digitada pelo usuário no login com a senha salva.
npm install bcrypt
npm install bcrypt@5.1.1
npm install-scripts approve bcrypt
npm install
# ou 
npm install-scripts approve bcrypt && npm install bcrypt
# mais tipagem
npm install -D @types/bcrypt
npm install -D @types/bcrypt@5.0.2

# instala JWT
npm install jsonwebtoken
npm install jsonwebtoken@9.0.3

# instala tipagem do JWT
npm install -D @types/jsonwebtoken
npm install -D @types/jsonwebtoken@9.0.10

# instala a biblioteca do TensorFlow (pode precisar ter dependência aprovada no allowScripts do package.json)
npm install @tensorflow/tfjs-node
npm install @tensorflow/tfjs-node@4.22

# instala SDK do Cliente - encapsula a API OpenRouter com segurança de tipos e tipos gerados automaticamente
npm install @openrouter/sdk

# Instala o pacote principal de alto nível do LangChain.js (agentes, cadeias, utilitários e inicializadores como createAgent e initChatModel).
npm install langchain 
# Instala as abstrações base e interfaces fundamentais do ecossistema (mensagens, runnables, tools, esquemas e tipos compartilhados entre pacotes).
npm install @langchain/core
# Instala a integração oficial com a OpenRouter (como ChatOpenRouter), permitindo conectar modelos da OpenRouter ao LangChain.js.
npm install @langchain/openrouter
# instala o pacote deepagents do ecossistema LangChain (em JavaScript/TypeScript), que fornece um harness pronto para criar agentes mais complexos e autônomos (como createDeepAgent), construídos sobre o LangGraph.
npm install deepagents
# instala o pacote oficial unificado de integração do LangChain.js com modelos e serviços do Google (como Google AI Studio e Gemini Enterprise Agent Platform), substituindo os pacotes legados @langchain/google-genai e @langchain/google-vertexai para novos projetos.
npm install @langchain/google
# instalar o ambiente de execução de orquestração: execução durável, streaming, interação humana e persistência.
npm install @langchain/langgraph


Obs¹: não esqueça de criar o .gitignore
Obs²: não esqueça de criar o .env e o .env.example
```

### Comandos úteis

```bash
# reinstala as dependências (node_modules) a partir do package.json (duas opções de comandos)
npm ci
npm install

# lista versões do Node instaladas no notebook
nvm ls

# lista versões LTS disponíveis no repositório remoto para serem instaladas no notebook
nvm ls-remote --lts

# Vê qual versão do Node está ativa no notebook
node -v

# instala a versão do Node
nvm install versão
nvm install v22.23.5

# ativa a versão do Node. A troca vale só para o terminal atual, a não ser que você use nvm alias default.
nvm use 22

# define qual versão do Node estará ativa por padrão/default
nvm alias default 22

# verifica qual é a versão estável mais recente do typescript
npm view typescript dist-tags

# verifica qual versão do Node é compatível com essa versão do typescript
npm view typescript@7.0.2 engines

# verifica quais as versões mais recentes do Typescript 6
npm view typescript@6 version

# verifica qual versão do types/node 22 será instalada (a última da lista - mais autual)
npm view @types/node@22 version

# verifica qual versão do typescript está instalada
npx tsc -v

# verifica qual versão do types/node está instalada
npm ls @types/node

# instala tsx (um executor de ficheiros TypeScript/JavaScript ultrarrápido alimentado pelo esbuild. Permite executar ficheiros .ts diretamente no terminal durante o desenvolvimento (ex: npx tsx src/server.ts) sem precisar de compilar manualmente primeiro.)
npm install -D tsx
npm install -D tsx@4.19.2

# instala ts-node (O executor de TypeScript tradicional para Node.js. Cumpre um papel semelhante ao tsx (executar .ts em ambiente local sem build prévio).)
npm install -D ts-node
npm install -D ts-node@10.9.2

# converte arquivo Typescript para Javascript
npx tsc src/server.ts

# gera arquivo de configuração do Typescript (tsconfig.json)
npx tsc --init

# instala o Knex (é um SQL Query Builder - construtor de consultas SQL. Funciona como camada de abstração)
npm install knex

# instala tratamento de erros para funções async. Necessário apenas para versões 4 ou anteriores do Express. Já vem nativo no Express 5.
npm install express-async-errors
npm install express-async-errors@3.1.1

# instala a CLI (ferramenta de linha de comando) do Prisma. Serve para criar migrações (prisma migrate), abrir o painel visual (prisma studio) e gerar os tipos com base no seu esquema (prisma generate). Fica em -D porque só é usada durante o desenvolvimento.
npm install -D prisma
npm install -D prisma@6.2.1

# instala a biblioteca que você importa no código da aplicação (import { PrismaClient } from '@prisma/client') para fazer as consultas, inserções e atualizações no banco de dados. Fica nas dependências de produção porque o servidor precisa dela rodando em tempo de execução.
npm install @prisma/client@6.2.1

# esse comando inicializa o Prisma no seu projeto configurando-o para usar o banco de dados SQLite. Cria a pasta prisma/ com o arquivo schema.prisma dentro dela, pré-configurado com o provedor sqlite. Cria (ou atualiza) o arquivo .env na raiz do projeto com a variável de conexão para o arquivo local do SQLite (DATABASE_URL="file:./dev.db"). Dá para substituir o sqlite por postgresql, mysql, mongodb, sqlserver e outros. O Prisma ajusta automaticamente a DATABASE_URL no seu arquivo .env para a estrutura de conexão padrão do banco escolhido.
npx prisma init --datasource-provider sqlite

# comando para abrir a interface do banco de dados
npx prisma studio

# Tenta atualizar pacotes para versões compatíveis e seguras sem quebrar o código (breaking changes).
npm audit fix 

# Força atualizações maiores que podem exigir alterações no seu código. Use com cuidado e teste o projeto depois.
npm audit fix --force 

# para ver o link do site oficial ou repositório da biblioteca instalada no package.json (ex: deepagents)
npm view deepagents homepage repository

# adicione esse script no package.json ("typecheck": "tsc --noEmit")
# acione verificação de tipagem para saber quantos erros existem
 npm run typecheck
# Diagnóstico de tempo/arquivos no typecheck
npx tsc --noEmit --extendedDiagnostics

# Lista o que está defasado sem alterar package.json nem package-lock.json
# Verifica quais pacotes têm updates menores/patches sem forçar major
npm outdated

# Atualiza apenas os tipos do Node em uma etapa isolada (exemplo)
npm install -D @types/node@latest

# instala globalmente o pacote ntl (Node Task List), um utilitário de linha de comando que abre um menu interativo no terminal para listar e executar os scripts definidos no package.json do projeto. (a opção -g faz instalar para todo o sistema)
npm install -g ntl
# abre o menu interativo de scripts do diretório atual. Lista os scripts do package.json
ntl
```


## Package.json

```bash
# Scripts com --inspect
Serve para conectar automaticamente a IDE, via Javascript Debug Terminal, com a aplicação. 

# Scripts com --env-file=.env
Para rodar as variáveis do arquivo .env com a aplicação
```


## Tratamento Global de Erros
```bash
# tratador
handler-error.ts

# invólucro de erros
app-error.ts
```


## Conexão com Mongo
```bash
# arquivo de conexão
connect-mongodb-config.ts

# disponibilizar constante DB_KEY no arquivo .env ou como variável de ambiente. O arquivo .env precisa estar na raiz. 
.env

# adicionar --env-file=.env nos scripts de start e dev
pachage.json

# middleware genérico de conexão
database-connection-middleware.ts

# Aciona o middleware no server
server.ts
```


## Esquema de Validação

```bash
# instala o Zod
npm install zod

# cria middleware 
validate-schema-middleware.ts

# cria validador
news-schema-validation.ts

# adiciona a validação nas rotas
news-routes.ts

# adiciona no tratador de erros
error-handler.ts

```


## Referências

1. [Depurando Node.js](https://nodejs.org/learn/getting-started/debugging);
2. []();