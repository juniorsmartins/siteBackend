import { Router } from "express";
import { IAController } from "../ia/ia-controller.ts";
import { IaService } from "../ia/ia-service.ts";
import { iaSchemaValidation } from "../ia/ia-validation.ts";
import { validateSchemaMiddleware } from "../middlewares/validate-schema-middleware.ts";

const iaRouter = Router();

const iaService = new IaService();
const iaController = new IAController(iaService);

iaRouter.post("/", validateSchemaMiddleware(iaSchemaValidation), iaController.process.bind(iaController));

export { iaRouter };