import { Router } from "express";
import { FileUploadController } from "../controllers/files/file-upload-controller.ts";
import { fileUploadMiddleware } from "../middlewares/file-upload-middleware.ts";

const fileRouter = Router();

const fileUploadController = new FileUploadController();

fileRouter.post("/", fileUploadMiddleware, fileUploadController.create);

export { fileRouter };