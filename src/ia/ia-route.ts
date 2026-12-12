import { Router } from "express";
import { IAController } from "../ia/ia-controller.ts";
import { iaSchemaValidation } from "../ia/ia-validation.ts";
import { validateSchemaMiddleware } from "../middlewares/validate-schema-middleware.ts";

const iaRouter = Router();

const iaController = new IAController();

iaRouter.post("/", validateSchemaMiddleware(iaSchemaValidation), iaController.process.bind(iaController));

export { iaRouter };