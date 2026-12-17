import { Router } from "express";
import { OpenRouterChatController } from "../controllers/openrouter-chat-controller.ts";
import { OpenRouterChatService } from "../services/openrouter-chat-service.ts";
import { openRouterConfigDefaults } from "../configs/openrouter-config.ts";
import { openrouterChatSchemaValidation } from "../validations/openrouter-chat-validation.ts";
import { validateSchemaMiddleware } from "../../middlewares/validate-schema-middleware.ts";

const iaRouter = Router();

const openRouterRespService = new OpenRouterChatService(openRouterConfigDefaults);
const iaController = new OpenRouterChatController(openRouterRespService);

iaRouter.post("/", validateSchemaMiddleware(openrouterChatSchemaValidation), iaController.process.bind(iaController));

export { iaRouter };