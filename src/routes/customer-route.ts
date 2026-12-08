import { Router } from 'express';
import { customerRepository } from '../repositories/customer-repository.ts';
import { CustomerCreateService } from '../services/customers/customer-create-service.ts';
import { CustomerCreateController } from '../controllers/customers/customer-create-controller.ts';
import { validateSchemaMiddleware } from '../middlewares/validate-schema-middleware.ts';
import { customerSchemaCreateValidation } from '../validation/customer-schema-validation.ts';

const customerRouter = Router();

const customerCreateService = new CustomerCreateService(customerRepository);
const customerCreateController = new CustomerCreateController(customerCreateService);

customerRouter.post('/', validateSchemaMiddleware(customerSchemaCreateValidation), customerCreateController.create.bind(customerCreateController));

export { customerRouter };