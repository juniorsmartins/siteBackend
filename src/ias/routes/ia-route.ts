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
import { aboutRepository } from "../langgraph/about-repository.ts";
import { AboutCreateService } from "../../services/abouts/about-create-service.ts";
import { AboutCreateController } from "../../controllers/abouts/about-create-controller.ts";
import { aboutCreateSchemaValidation } from "../validations/ia-validation.ts";

const iaRouter = Router();

const openRouterRespService = new OpenRouterChatService(openRouterConfigDefaults);
const iaController = new OpenRouterChatController(openRouterRespService);

const langchainDeepAgentService = new LangchainDeepAgentService();
const langchainDeepAgentController = new LangchainDeepAgentController(langchainDeepAgentService);

const langGraphAgentService = new LangGraphAgentService();
const langGraphAgentController = new LangGraphAgentController(langGraphAgentService);

const aboutCreateService = new AboutCreateService(aboutRepository);
const aboutCreateController = new AboutCreateController(aboutCreateService);

iaRouter.post("/", validateSchemaMiddleware(openrouterChatSchemaValidation), iaController.process.bind(iaController));
iaRouter.post("/agent", validateSchemaMiddleware(langchainAgentSchemaValidation), langchainDeepAgentController.agentAction.bind(langchainDeepAgentController));
iaRouter.get("/graph/:thread_id", langGraphAgentController.findHistoryByThreadId.bind(langGraphAgentController));
iaRouter.post("/graph", validateSchemaMiddleware(langgraphAgentSchemaValidation), langGraphAgentController.agentAction.bind(langGraphAgentController));
iaRouter.post("/about", validateSchemaMiddleware(aboutCreateSchemaValidation), aboutCreateController.create.bind(aboutCreateController));

export { iaRouter };