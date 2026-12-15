import { Router } from "express";
import { IAController } from "../controllers/ia-controller.ts";
import { OpenRouterRespService } from "../services/openrouter-resp-service.ts";
import { openRouterConfigured } from "../configs/ia-config.ts";
import { iaSchemaValidation } from "../validations/ia-validation.ts";
import { validateSchemaMiddleware } from "../../middlewares/validate-schema-middleware.ts";


const iaRouter = Router();

const openRouterRespService = new OpenRouterRespService(openRouterConfigured);
const iaController = new IAController(openRouterRespService);

iaRouter.post("/", validateSchemaMiddleware(iaSchemaValidation), iaController.process.bind(iaController));

export { iaRouter };