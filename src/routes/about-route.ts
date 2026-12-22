import { Router } from 'express';
import { aboutRepository } from '../repositories/about-repository.ts';
import { AboutCreateService } from '../services/abouts/about-create-service.ts';
import { AboutCreateController } from '../controllers/abouts/about-create-controller.ts';
import { validateSchemaMiddleware } from '../middlewares/validate-schema-middleware.ts';
import { aboutCreateSchemaValidation } from '../validations/about-validation.ts';

const aboutRouter = Router();

const aboutCreateService = new AboutCreateService(aboutRepository);
const aboutCreateController = new AboutCreateController(aboutCreateService);

aboutRouter.post("/", validateSchemaMiddleware(aboutCreateSchemaValidation), aboutCreateController.create.bind(aboutCreateController));

export { aboutRouter };