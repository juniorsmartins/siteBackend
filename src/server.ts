import express from "express";
import { router } from "./routes/index.ts";
import { handlerError } from "./errors/handler-error.ts";
import { createDatabaseConnectionMiddleware } from "./middlewares/database-connection-middleware.ts";
import { connectMongoDB } from "./configs/connect-mongodb-config.ts";
import cors from 'cors';

const PORT = process.env.PORT || 3333;

const app = express(); /* Cria uma instância do aplicativo Express */

/* Middlewares Globais */
app.use(express.json()); /* Habilita o parsing de JSON no corpo das requisições */
app.use(cors({ origin: '*' })); /* Habilita o CORS para todas as rotas */
app.use(createDatabaseConnectionMiddleware(connectMongoDB)); // Aplica o middleware de conexão com o banco de dados globalmente

/* Rotas */
app.use(router);

/* Middlewares Globais - tratamento de erros */
// Deve ser registrado após todas as rotas e outros middlewares.
app.use(handlerError); 

/* Inicializa o servidor */
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}.`);
});

// Exportação padrão necessária para Serverless na Vercel
export default app;

// Exportação nomeada do aplicativo Express, útil para testes ou outros usos fora do ambiente Serverless
export { app };
