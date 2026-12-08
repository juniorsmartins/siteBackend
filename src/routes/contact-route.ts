import { Router } from 'express';
import { contactRepository } from '../repositories/contact-repository.ts';
import { ContactCreateService } from '../services/contact/contact-create-service.ts';
import { ContactCreateController } from '../controllers/contacts/contact-create-controller.ts';
import { validateSchemaMiddleware } from "../middlewares/validate-schema-middleware.ts";
import { contactSchemaCreateValidation } from '../validation/contact-schema-validation.ts';

const contactRouter = Router();

const contactCreateService = new ContactCreateService(contactRepository);
const contactCreateController = new ContactCreateController(contactCreateService);

contactRouter.post('/', validateSchemaMiddleware(contactSchemaCreateValidation), contactCreateController.create.bind(contactCreateController));

export { contactRouter };
