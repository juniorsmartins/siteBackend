import { Router } from "express";
import { FileUploadController } from "../controllers/files/file-upload-controller.ts";
import { FileUploadService } from "../services/files/file-upload-service.ts";
import { fileUploadMiddleware } from "../middlewares/file-upload-middleware.ts";
import { validateSchemaMiddleware } from "../middlewares/validate-schema-middleware.ts";
import { fileUploadBodySchema } from "../validations/file-validation.ts";

const fileRouter = Router();

const fileUploadService = new FileUploadService();
const fileUploadController = new FileUploadController(fileUploadService);

fileRouter.post("/", fileUploadMiddleware, validateSchemaMiddleware(fileUploadBodySchema), fileUploadController.upload.bind(fileUploadController));

export { fileRouter };