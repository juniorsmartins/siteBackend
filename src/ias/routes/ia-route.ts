import { Router } from "express";
import { OpenRouterChatController } from "../controllers/openrouter-chat-controller.ts";
import { OpenRouterChatService } from "../services/openrouter-chat-service.ts";
import { openRouterConfigDefaults } from "../configs/openrouter-config.ts";
import { openrouterChatSchemaValidation } from "../validations/ia-validation.ts";
import { validateSchemaMiddleware } from "../../middlewares/validate-schema-middleware.ts";
import { LangchainDeepAgentController } from "../controllers/langchain-agent-controller.ts";
import { LangchainDeepAgentService } from "../services/langchain-agent-service.ts";
import { langchainAgentSchemaValidation } from "../validations/ia-validation.ts";

const iaRouter = Router();

const openRouterRespService = new OpenRouterChatService(openRouterConfigDefaults);
const iaController = new OpenRouterChatController(openRouterRespService);

const langchainDeepAgentService = new LangchainDeepAgentService();
const langchainDeepAgentController = new LangchainDeepAgentController(langchainDeepAgentService);

iaRouter.post("/", validateSchemaMiddleware(openrouterChatSchemaValidation), iaController.process.bind(iaController));
iaRouter.post("/agent", validateSchemaMiddleware(langchainAgentSchemaValidation), langchainDeepAgentController.agentAction.bind(langchainDeepAgentController));

export { iaRouter };