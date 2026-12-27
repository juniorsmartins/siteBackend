import { Router } from "express";
import { OpenRouterChatController } from "../controllers/openrouter-chat-controller.ts";
import { OpenRouterChatService } from "../services/openrouter-chat-service.ts";
import { openRouterConfigDefaults } from "../configs/openrouter-config.ts";
import { openrouterChatSchemaValidation } from "../validations/ia-validation.ts";
import { validateSchemaMiddleware } from "../../middlewares/validate-schema-middleware.ts";
import { LangchainDeepAgentController } from "../controllers/langchain-agent-controller.ts";
import { LangchainDeepAgentService } from "../services/langchain-agent-service.ts";
import { langchainAgentSchemaValidation } from "../validations/ia-validation.ts";
import { LangGraphAgentController } from "../controllers/langgraph-agent-controller.ts";
import { LangGraphAgentService } from "../services/langgraph-agent-service.ts";
import { langgraphAgentSchemaValidation } from "../validations/ia-validation.ts";
import { WriterService } from "../services/writer-service.ts";
import { WriterController } from "../controllers/writer-controller.ts";
import { JournalisticBriefingSchema } from "../validations/writer-validation.ts";

const iaRouter = Router();

const openRouterRespService = new OpenRouterChatService(openRouterConfigDefaults);
const iaController = new OpenRouterChatController(openRouterRespService);

const langchainDeepAgentService = new LangchainDeepAgentService();
const langchainDeepAgentController = new LangchainDeepAgentController(langchainDeepAgentService);

const langGraphAgentService = new LangGraphAgentService();
const langGraphAgentController = new LangGraphAgentController(langGraphAgentService);

const writerService = new WriterService();
const writerController = new WriterController(writerService);

iaRouter.post("/", validateSchemaMiddleware(openrouterChatSchemaValidation), iaController.process.bind(iaController));
iaRouter.post("/agent", validateSchemaMiddleware(langchainAgentSchemaValidation), langchainDeepAgentController.agentAction.bind(langchainDeepAgentController));
iaRouter.post("/graph", validateSchemaMiddleware(langgraphAgentSchemaValidation), langGraphAgentController.agentAction.bind(langGraphAgentController));
iaRouter.post("/journalism/writer", validateSchemaMiddleware(JournalisticBriefingSchema), writerController.writer.bind(writerController));
// iaRouter.post("/software/coder", );

export { iaRouter };